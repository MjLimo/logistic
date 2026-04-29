# Image Assets Guide for K&J Logistics

This folder contains all image assets for the K&J Logistics frontend. Add your images to the appropriate subdirectories below.

## 📁 Folder Structure

### `/images/hero/`
**Purpose:** Hero section background images
**Recommended Images:**
- `truck-hero.jpg` - Large truck or delivery vehicle image
- `warehouse.jpg` - Logistics warehouse or hub
- `global-map.jpg` - World map showing coverage

**Size Recommendations:** 1920x1080px or larger

---

### `/images/services/`
**Purpose:** Service card images (one image for each service)
**Image Files to Add:**
1. `express.png` - Express/fast shipping icon or image
2. `tracking.png` - Real-time tracking icon or GPS visualization
3. `secure.png` - Security/lock/safe box icon or image
4. `worldwide.png` - Global/world map or international shipping icon
5. `pricing.png` - Money/pricing/calculator icon or image
6. `support.png` - Customer support/phone/headset icon or image

**Size Recommendations:** 300x300px (square format works best)
**Format:** PNG with transparency recommended

---

### `/images/features/`
**Purpose:** Features section images
**Recommended Images:**
- `logistics.png` - Team working in logistics, logistics center, or moving boxes
- `team.jpg` - K&J Logistics team photo
- `operations.jpg` - Operations center or logistics workflow

**Size Recommendations:** 500x500px or larger (square format)

---

## 🎨 Image Usage in HTML

The frontend is configured to use these images as follows:

### Hero Section
- Uses animated truck and package emojis (no image needed)

### Service Cards
- Images: `/images/services/express.png`, `/images/services/tracking.png`, etc.
- Fallback: Emoji icons (⚡, 🔍, 🔒, etc.) if images are missing

### Features Section
- Image: `/images/features/logistics.png`
- Fallback: Large 📦 emoji if image is missing

---

## 📝 How to Add Images

### Option 1: Using File Explorer
1. Navigate to `frontend/public/images/` folder
2. Open the appropriate subdirectory (hero, services, or features)
3. Add your image files with the exact names listed above

### Option 2: Using Terminal/Command Line
```bash
# Navigate to your project
cd c:\Projects\PHP_8_2_PROJECTS\logistic\frontend\public\images

# Add images to the services folder
cd services
# Copy your images here

# Add images to features folder
cd ../features
# Copy your images here
```

---

## 🖼️ Image Format Guidelines

### For Service Cards
- **Format:** PNG or JPG
- **Size:** 300x300px
- **Background:** Transparent (PNG) for better integration
- **Style:** Clean, professional icons or illustrations

### For Hero Section
- **Format:** JPG (for optimization)
- **Size:** 1920x1080px minimum
- **Style:** High-quality, professional logistics imagery

### For Features Section
- **Format:** PNG or JPG
- **Size:** 500x500px minimum
- **Background:** Can include white background or transparent

---

## 🚀 Next Steps After Adding Images

1. Add all images to their respective folders
2. Run the frontend dev server: `npm run dev`
3. Visit `http://localhost:5173` to see images rendered
4. If images don't load, verify:
   - File names match exactly (case-sensitive)
   - Images are in the correct folder
   - Image format is supported (PNG, JPG, WEBP)

---

## 💡 Image Recommendations

### Stock Image Sources
- **Unsplash.com** - Free logistics, delivery, and warehouse images
- **Pexels.com** - Free professional photos
- **Pixabay.com** - Free stock images
- **Icons8.com** - Professional icons and illustrations
- **Flaticon.com** - Vector icons for services

### Search Terms
- "logistics" or "shipping"
- "delivery truck" or "moving van"
- "warehouse" or "distribution center"
- "worldwide map" or "global network"
- "customer support" or "team"

---

## ✅ Fallback System

If any image fails to load, the frontend will automatically display emoji fallbacks:
- Service cards: ⚡ 🔍 🔒 🌍 💰 📞
- Features section: 📦

This ensures the page looks good even without images!

---

## 📞 Questions?

Refer to the frontend code:
- **Home.jsx** - Image path definitions
- **Home.css** - Image display styles

Feel free to adjust image sizes in the CSS if needed!
