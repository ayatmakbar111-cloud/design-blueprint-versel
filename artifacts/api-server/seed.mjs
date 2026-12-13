// Development-only, explicit seed. Never run automatically on production startup.
import { createRequire } from "node:module";
import { randomBytes } from "node:crypto";
import bcrypt from "bcryptjs";
const require = createRequire(new URL("../../lib/db/package.json", import.meta.url));
const { Pool } = require("pg");
const pool = new Pool({ connectionString: process.env.DATABASE_URL });
const pieces = [
  ["Signature Blazer", "بليزر سيقنتشر", "Jackets", "Wool", 45, ["Plum", "Midnight", "Sand"], "Your everyday signature. A beautifully structured wool blazer, made to your measurements for effortless confidence.", "قطعتك المميزة كل يوم. بليزر صوف بقصّة متقنة، مفصّل على مقاسك لإطلالة واثقة بدون تكلّف."],
  ["Cropped Linen Jacket", "جاكيت كتان قصير", "Jackets", "Linen", 38, ["Sand", "Olive", "Ivory"], "Lightweight linen with a fresh cropped silhouette. A considered layer for Kuwait's warmer days.", "كتان خفيف بقصّة قصيرة عصرية. طبقة أنيقة تناسب أجواء الكويت الدافئة."],
  ["Wide-leg Trousers", "بنطلون واسع", "Trousers", "Crepe", 28, ["Midnight", "Cocoa", "Plum"], "Fluid crepe and a flattering wide leg. Made to move with you, from your first meeting to your evening plans.", "كريب انسيابي وقصّة واسعة مريحة. مفصّل ليتحرك معاك من أول اجتماع لي طلعة المساء."],
  ["Pleated Linen Pants", "بنطلون كتان بكسرات", "Trousers", "Linen", 30, ["Blush", "Ivory", "Olive"], "Soft linen, thoughtful pleats and a relaxed drape. Your new favourite for days that call for quiet elegance.", "كتان ناعم بكسرات مدروسة وقصّة مريحة. خيارك الجديد للأيام اللي تحتاج أناقة هادئة."],
  ["Open Silk Abaya", "عباية حرير مفتوحة", "Abayas", "Silk", 55, ["Onyx", "Midnight", "Cocoa"], "An open abaya in beautifully flowing silk. Understated, refined, and tailored around you.", "عباية مفتوحة بحرِير انسيابي راقٍ. بسيطة وأنيقة ومفصّلة لك إنتي."],
  ["Crepe Bisht Abaya", "عباية بشت كريب", "Abayas", "Crepe", 62, ["Cocoa", "Onyx", "Sand"], "The generous drape of a traditional bisht, reimagined in premium crepe. A timeless piece with a personal fit.", "وساعة البشت التقليدي بلمسة عصرية من الكريب الفاخر. قطعة ما يحدّها وقت ومفصّلة على مقاسك."],
];
const bags = [
  ["Tote", "شنطة توت", "Bags", "Linen", 35, ["Plum", "Midnight", "Sand", "Olive", "Blush", "Ivory", "Onyx", "Cocoa"], "An everyday tote with room for all the little things you carry. Choose its finish and make it yours.", "شنطة يومية واسعة لكل أغراضج الصغيرة. اختاري خامتها ولمساتها وخليها على ذوقج."],
  ["Crossbody", "شنطة كروس بودي", "Bags", "Linen", 28, ["Plum", "Midnight", "Sand", "Olive", "Blush", "Ivory", "Onyx", "Cocoa"], "A hands-free crossbody shape for busy days and easy evenings. Customize the material, strap and hardware.", "موديل كروس بودي عملي لأيامج المشغولة وطلعاتج الخفيفة. خصصي الخامة والحزام ولون المعدن."],
  ["Clutch", "شنطة كلتش", "Bags", "Linen", 22, ["Plum", "Midnight", "Sand", "Olive", "Blush", "Ivory", "Onyx", "Cocoa"], "A compact clutch for occasions and evenings out. Add a chain and your initials for a personal finish.", "شنطة كلتش صغيرة للمناسبات والسهرات. ضيفي لها سلسلة وأحرفج للمسة خاصة."],
];
try {
  for (const [nameEn, nameAr, category, fabric, price, colors, descriptionEn, descriptionAr] of pieces) {
    const exists = await pool.query("SELECT id FROM tafsal_products WHERE name_en = $1", [nameEn]);
    if (!exists.rowCount) await pool.query("INSERT INTO tafsal_products (name_en,name_ar,description_en,description_ar,category,fabric,fabrics,price,colors,images,featured) VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,'[]'::jsonb,true)", [nameEn, nameAr, descriptionEn, descriptionAr, category, fabric, JSON.stringify([fabric]), price, JSON.stringify(colors)]);
  }
  for (const [nameEn, nameAr, category, fabric, price, colors, descriptionEn, descriptionAr] of bags) {
    const exists = await pool.query("SELECT id FROM tafsal_products WHERE category = $1 AND name_en = $2", [category, nameEn]);
    if (!exists.rowCount) await pool.query("INSERT INTO tafsal_products (name_en,name_ar,description_en,description_ar,category,fabric,fabrics,price,colors,images,featured) VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,'[]'::jsonb,false)", [nameEn, nameAr, descriptionEn, descriptionAr, category, fabric, JSON.stringify([fabric]), price, JSON.stringify(colors)]);
  }
  const existing = await pool.query("SELECT id FROM tafsal_users WHERE role = 'admin' LIMIT 1");
  if (!existing.rowCount) {
    const email = "admin@tafsal.local";
    const password = randomBytes(18).toString("base64url");
    await pool.query("INSERT INTO tafsal_users (email,password_hash,name,role) VALUES ($1,$2,$3,'admin')", [email, await bcrypt.hash(password, 12), "Tafsal Atelier"]);
    // This one-time output is for the project owner only, never application logs.
    process.stdout.write(JSON.stringify({ adminEmail: email, temporaryPassword: password, seededProducts: pieces.length + bags.length }) + "\n");
  } else process.stdout.write(JSON.stringify({ seededProducts: pieces.length + bags.length, adminAlreadyExists: true }) + "\n");
} finally { await pool.end(); }
