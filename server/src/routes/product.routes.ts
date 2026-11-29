import { Router, Request, Response } from 'express'
import { prisma } from '../lib/prisma.js'

const router = Router()

// GET /api/products - List products with optional search & category filter
router.get('/', async (req: Request, res: Response) => {
  try {
    const { category, search, limit = '50', page = '1' } = req.query

    const take = parseInt(limit as string, 10)
    const skip = (parseInt(page as string, 10) - 1) * take

    const where: any = { isPublished: true }
    if (category && typeof category === 'string') {
      where.category = { contains: category }
    }
    if (search && typeof search === 'string') {
      where.OR = [
        { name: { contains: search } },
        { shortDescription: { contains: search } },
        { description: { contains: search } },
      ]
    }

    const [products, total] = await Promise.all([
      prisma.product.findMany({
        where,
        take,
        skip,
        include: {
          variants: true,
          reviews: {
            take: 3,
            orderBy: { createdAt: 'desc' },
          },
        },
        orderBy: { createdAt: 'desc' },
      }),
      prisma.product.count({ where }),
    ])

    // Parse image JSON strings safely
    const formatted = products.map((p) => {
      let parsedImages: string[] = []
      try {
        parsedImages = JSON.parse(p.images)
      } catch {
        parsedImages = p.images ? [p.images] : []
      }
      if (!parsedImages.length) {
        if (p.slug.includes('farm') || p.slug.includes('granule')) {
          parsedImages = ['/images/product-biochar.jpg']
        } else if (p.slug.includes('inoculat') || p.slug.includes('nursery')) {
          parsedImages = ['/images/product-inoculated.jpg']
        } else {
          parsedImages = ['/images/product-potting.jpg']
        }
      }
      return {
        ...p,
        imagesList: parsedImages,
      }
    })

    res.json({
      success: true,
      data: formatted,
      pagination: {
        total,
        page: parseInt(page as string, 10),
        limit: take,
        totalPages: Math.ceil(total / take),
      },
    })
  } catch (err: any) {
    res.status(500).json({ success: false, error: 'Failed to fetch products', details: err.message })
  }
})

// GET /api/products/:idOrSlug
router.get('/:idOrSlug', async (req: Request, res: Response) => {
  try {
    const idOrSlug = req.params.idOrSlug as string

    const product = await prisma.product.findFirst({
      where: {
        OR: [{ id: idOrSlug }, { slug: idOrSlug }],
      },
      include: {
        variants: true,
        batchReports: true,
        reviews: {
          take: 10,
          orderBy: { createdAt: 'desc' },
        },
      },
    })

    if (!product) {
      return res.status(404).json({ success: false, error: 'Product not found' })
    }

    let parsedImages: string[] = []
    try {
      parsedImages = JSON.parse(product.images)
    } catch {
      parsedImages = product.images ? [product.images] : []
    }

    res.json({
      success: true,
      data: {
        ...product,
        imagesList: parsedImages,
      },
    })
  } catch (err: any) {
    res.status(500).json({ success: false, error: 'Failed to fetch product', details: err.message })
  }
})

// POST /api/products - Create a new product with initial variant (Admin)
router.post('/', async (req: Request, res: Response) => {
  try {
    const {
      name,
      slug,
      category = 'Soil Conditioner',
      tagline,
      shortDescription,
      description,
      images,
      variantTitle = '500 g Pouch',
      weightKg = 0.5,
      price = 199,
      compareAtPrice,
      sku,
      stockQuantity = 100,
    } = req.body

    if (!name || !shortDescription) {
      return res.status(400).json({ success: false, error: 'Product name and short description are required' })
    }

    const generatedSlug =
      (slug && slug.trim()) ||
      name
        .toLowerCase()
        .trim()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/^-|-$/g, '') + `-${Date.now().toString().slice(-4)}`

    const generatedSku = (sku && sku.trim()) || `EG-${Date.now().toString().slice(-6)}`

    const imagesJson = Array.isArray(images)
      ? JSON.stringify(images)
      : typeof images === 'string' && images.trim()
        ? images.trim().startsWith('[')
          ? images.trim()
          : JSON.stringify([images.trim()])
        : JSON.stringify(['/images/biochar-soil-enhancer-front.jpg'])

    const created = await prisma.product.create({
      data: {
        name: name.trim(),
        slug: generatedSlug,
        category: category.trim(),
        tagline: tagline?.trim() || null,
        shortDescription: shortDescription.trim(),
        description: (description || shortDescription).trim(),
        images: imagesJson,
        isPublished: true,
        variants: {
          create: {
            title: variantTitle.trim(),
            weightKg: Number(weightKg) || 0.5,
            price: Number(price) || 0,
            compareAtPrice: compareAtPrice ? Number(compareAtPrice) : null,
            sku: generatedSku,
            stockQuantity: Number(stockQuantity) || 0,
          },
        },
      },
      include: { variants: true },
    })

    res.status(201).json({ success: true, data: created })
  } catch (err: any) {
    res.status(500).json({ success: false, error: 'Failed to create product', details: err.message })
  }
})

// PATCH /api/products/:id - Update product details (Admin)
router.patch('/:id', async (req: Request, res: Response) => {
  try {
    const id = req.params.id as string
    const { name, category, tagline, shortDescription, description, isPublished, images } = req.body

    const data: any = {}
    if (name !== undefined) data.name = name.trim()
    if (category !== undefined) data.category = category.trim()
    if (tagline !== undefined) data.tagline = tagline?.trim() || null
    if (shortDescription !== undefined) data.shortDescription = shortDescription.trim()
    if (description !== undefined) data.description = description.trim()
    if (isPublished !== undefined) data.isPublished = Boolean(isPublished)
    if (images !== undefined) {
      data.images = Array.isArray(images) ? JSON.stringify(images) : images
    }

    const updated = await prisma.product.update({
      where: { id },
      data,
      include: { variants: true },
    })

    res.json({ success: true, data: updated })
  } catch (err: any) {
    res.status(500).json({ success: false, error: 'Failed to update product', details: err.message })
  }
})

// DELETE /api/products/:id - Delete product (Admin)
router.delete('/:id', async (req: Request, res: Response) => {
  try {
    const id = req.params.id as string
    await prisma.product.delete({ where: { id } })
    res.json({ success: true, message: 'Product deleted successfully' })
  } catch (err: any) {
    res.status(500).json({ success: false, error: 'Failed to delete product', details: err.message })
  }
})

// POST /api/products/:id/variants - Add a pack variant to a product (Admin)
router.post('/:id/variants', async (req: Request, res: Response) => {
  try {
    const productId = req.params.id as string
    const { title, weightKg, price, compareAtPrice, sku, stockQuantity = 0, isBulkQuoteOnly = false } = req.body

    if (!title || weightKg === undefined || price === undefined) {
      return res.status(400).json({ success: false, error: 'Variant title, weightKg, and price are required' })
    }

    const variant = await prisma.productVariant.create({
      data: {
        productId,
        title: title.trim(),
        weightKg: Number(weightKg),
        price: Number(price),
        compareAtPrice: compareAtPrice ? Number(compareAtPrice) : null,
        sku: (sku && sku.trim()) || `EG-${Date.now().toString().slice(-6)}`,
        stockQuantity: Number(stockQuantity) || 0,
        isBulkQuoteOnly: Boolean(isBulkQuoteOnly),
      },
    })

    res.status(201).json({ success: true, data: variant })
  } catch (err: any) {
    res.status(500).json({ success: false, error: 'Failed to add variant', details: err.message })
  }
})

// PATCH /api/products/variants/:variantId - Update variant stock & pricing (Admin)
router.patch('/variants/:variantId', async (req: Request, res: Response) => {
  try {
    const variantId = req.params.variantId as string
    const { title, weightKg, price, compareAtPrice, stockQuantity, isActive, isBulkQuoteOnly } = req.body

    const data: any = {}
    if (title !== undefined) data.title = title.trim()
    if (weightKg !== undefined) data.weightKg = Number(weightKg)
    if (price !== undefined) data.price = Number(price)
    if (compareAtPrice !== undefined) data.compareAtPrice = compareAtPrice ? Number(compareAtPrice) : null
    if (stockQuantity !== undefined) data.stockQuantity = Number(stockQuantity)
    if (isActive !== undefined) data.isActive = Boolean(isActive)
    if (isBulkQuoteOnly !== undefined) data.isBulkQuoteOnly = Boolean(isBulkQuoteOnly)

    const updated = await prisma.productVariant.update({
      where: { id: variantId },
      data,
    })

    res.json({ success: true, data: updated })
  } catch (err: any) {
    res.status(500).json({ success: false, error: 'Failed to update variant', details: err.message })
  }
})

export default router
