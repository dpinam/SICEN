const News = require('../models/News');
const User = require('../models/User');
const asyncHandler = require('../utils/asyncHandler');
const HttpError = require('../utils/httpError');
const { logAudit } = require('../utils/audit');
const { notifyUsers } = require('../utils/notify');
const { hasPermission } = require('../middlewares/permissionMiddleware');

function toDto(n) {
  return {
    id: n._id,
    title: n.title,
    summary: n.summary,
    body: n.body,
    category: n.category,
    featured: n.featured,
    status: n.status,
    publishedAt: n.publishedAt,
    attachments: n.attachments,
    author: n.createdBy && n.createdBy.username ? n.createdBy.fullName || n.createdBy.username : undefined,
    updatedAt: n.updatedAt,
  };
}

function pick(body) {
  const data = {};
  ['title', 'summary', 'body', 'category', 'featured', 'status', 'publishedAt', 'attachments'].forEach((k) => {
    if (body[k] !== undefined) data[k] = body[k];
  });
  // Una fecha sin hora (AAAA-MM-DD) se guarda con la hora actual para ordenar bien las del mismo día.
  if (typeof data.publishedAt === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(data.publishedAt)) {
    data.publishedAt = new Date(`${data.publishedAt}T${new Date().toISOString().slice(11)}`);
  }
  return data;
}

function escapeRegex(text) {
  return text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

/**
 * GET /api/news?q=&category=&from=&to=&featured=&page=&limit= (RF-021)
 * Lista paginada de noticias publicadas, de la más reciente a la más antigua.
 * Con permiso news:manage y status=all también se incluyen los borradores.
 */
const listNews = asyncHandler(async (req, res) => {
  const filter = {};
  const canManage = hasPermission(req, 'news:manage');
  if (!(canManage && req.query.status === 'all')) filter.status = 'published';
  if (req.query.category) filter.category = req.query.category;
  if (req.query.featured === 'true') filter.featured = true;
  if (req.query.from || req.query.to) {
    filter.publishedAt = {};
    if (req.query.from) filter.publishedAt.$gte = new Date(req.query.from);
    if (req.query.to) filter.publishedAt.$lte = new Date(`${req.query.to}T23:59:59.999Z`);
    if (Object.values(filter.publishedAt).some((d) => Number.isNaN(d.getTime()))) {
      throw new HttpError(400, 'Las fechas del filtro no son válidas (use AAAA-MM-DD)');
    }
  }
  const q = (req.query.q || '').trim();
  if (q) {
    const rx = new RegExp(escapeRegex(q.slice(0, 80)), 'i');
    filter.$or = [{ title: rx }, { summary: rx }, { body: rx }];
  }

  const limit = Math.min(Math.max(parseInt(req.query.limit, 10) || 9, 1), 50);
  const page = Math.max(parseInt(req.query.page, 10) || 1, 1);
  const [items, total] = await Promise.all([
    News.find(filter).populate('createdBy', 'username fullName').sort({ publishedAt: -1 }).skip((page - 1) * limit).limit(limit),
    News.countDocuments(filter),
  ]);
  res.json({ page, pages: Math.max(Math.ceil(total / limit), 1), total, items: items.map(toDto) });
});

/** GET /api/news/:id (RF-021) */
const getNews = asyncHandler(async (req, res) => {
  const n = await News.findById(req.params.id).populate('createdBy', 'username fullName');
  if (!n || (n.status !== 'published' && !hasPermission(req, 'news:manage'))) {
    throw new HttpError(404, 'Noticia no encontrada');
  }
  res.json(toDto(n));
});

async function announce(news) {
  const users = await User.find({ status: 'active' }).select('_id');
  await notifyUsers(users.map((u) => u._id), {
    title: 'Nueva noticia publicada',
    message: news.title.slice(0, 900),
    type: 'info',
  });
}

/** POST /api/news (RF-021): publica una noticia y avisa a todos los usuarios activos. */
const createNews = asyncHandler(async (req, res) => {
  const news = await News.create({ ...pick(req.body), createdBy: req.user.id });
  await logAudit(req, 'CREATE', 'news', news._id, { titulo: news.title, estado: news.status });
  if (news.status === 'published') await announce(news);
  await news.populate('createdBy', 'username fullName');
  res.status(201).json({ message: 'Noticia publicada correctamente', news: toDto(news) });
});

/** PUT /api/news/:id (RF-021) */
const updateNews = asyncHandler(async (req, res) => {
  const news = await News.findById(req.params.id);
  if (!news) throw new HttpError(404, 'Noticia no encontrada');
  const wasDraft = news.status !== 'published';
  news.set(pick(req.body));
  await news.save();
  await logAudit(req, 'UPDATE', 'news', news._id, { titulo: news.title, estado: news.status });
  if (wasDraft && news.status === 'published') await announce(news);
  await news.populate('createdBy', 'username fullName');
  res.json({ message: 'Noticia actualizada correctamente', news: toDto(news) });
});

/** DELETE /api/news/:id (RF-021) */
const deleteNews = asyncHandler(async (req, res) => {
  const news = await News.findByIdAndDelete(req.params.id);
  if (!news) throw new HttpError(404, 'Noticia no encontrada');
  await logAudit(req, 'DELETE', 'news', news._id, { titulo: news.title });
  res.json({ message: 'Noticia eliminada correctamente' });
});

module.exports = { listNews, getNews, createNews, updateNews, deleteNews };
