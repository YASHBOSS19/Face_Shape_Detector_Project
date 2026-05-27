export interface RecommendationItem {
  title: string;
  description: string;
  suitability: 'highly-recommended' | 'recommended' | 'avoid';
  styleTag?: string;
}

export interface EyewearItem {
  style: string;
  description: string;
  suitability: 'excellent' | 'neutral' | 'avoid';
}

export interface MakeupContour {
  stepNumber: number;
  action: 'Contour' | 'Highlight' | 'Blush';
  description: string;
}

export interface GroomingTip {
  title: string;
  description: string;
}

export interface RichRecommendations {
  shapeDescription: string;
  keyCharacteristics: string[];
  hairstyles: RecommendationItem[];
  beards: RecommendationItem[];
  eyewear: EyewearItem[];
  makeup: MakeupContour[];
  grooming: GroomingTip[];
}

export const getRecommendationsForShape = (shape: string): RichRecommendations => {
  const normalized = shape.trim().toLowerCase();

  switch (normalized) {
    case 'round':
      return {
        shapeDescription: "A circular face shape with soft, curved lines, full cheeks, and equal width and length. There are few sharp angles.",
        keyCharacteristics: ["Width and length are equal", "Soft jawline and chin", "Cheekbones are the widest part of the face"],
        hairstyles: [
          { title: "High-Volume Quiff", description: "Adds crucial height at the crown, which visually elongates the head and balances out full cheeks.", suitability: "highly-recommended", styleTag: "Modern & Bold" },
          { title: "Asymmetrical Bob / Side Sweep", description: "Creates diagonals that cut across the circular outline, breaking up the symmetry.", suitability: "highly-recommended", styleTag: "Classic Elegant" },
          { title: "Long Layered Waves", description: "Layers falling past the chin draw the eyes downward, giving an illusion of a longer face.", suitability: "recommended", styleTag: "Soft Chic" },
          { title: "Buzz Cut / Flat Fringes", description: "Avoid flat cuts that sit straight across the forehead, as they make the face appear even wider.", suitability: "avoid", styleTag: "Not Recommended" }
        ],
        beards: [
          { title: "Short Boxed Beard (Textured)", description: "Keep sides trimmed thin and grow length slightly at the chin to build vertical lines.", suitability: "highly-recommended" },
          { title: "Extended Goatee", description: "Elongates the chin and breaks the round lower curve of the face.", suitability: "recommended" },
          { title: "Thick Sideburns & Moustache", description: "Avoid wide sideburns as they add volume to the sides of your face.", suitability: "avoid" }
        ],
        eyewear: [
          { style: "Square / Rectangular Frames", description: "Adds angular structure and sharp lines to contrast with the soft facial contours.", suitability: "excellent" },
          { style: "Wayfarer Styles", description: "Adds flattering horizontal lines that structure the cheeks.", suitability: "excellent" },
          { style: "Small Round Frames", description: "Round lenses accentuate the circular profile and make the face look rounder.", suitability: "avoid" }
        ],
        makeup: [
          { stepNumber: 1, action: "Contour", description: "Apply contour color along the temples and diagonally down the hollows of your cheeks from ears to mouth corners." },
          { stepNumber: 2, action: "Contour", description: "Shade along the outer edges of the jawline to create the illusion of a narrower lower face." },
          { stepNumber: 3, action: "Highlight", description: "Highlight the center of the forehead, the bridge of the nose, and the peak of the chin to draw focus vertically." }
        ],
        grooming: [
          { title: "Cheekline definition", description: "Keep your beard cheekline high and angled rather than rounded. Clean lines define the jaw." },
          { title: "Hair Partings", description: "Opt for a deep side part to create a slimming vertical and diagonal focus." }
        ]
      };

    case 'square':
      return {
        shapeDescription: "A strong, powerful structure featuring a broad forehead, straight sides, and a prominent horizontal jawline of equal width.",
        keyCharacteristics: ["Forehead, cheekbones, and jaw are identical in width", "Sharp, angled jawline corners", "Straight, structural sides"],
        hairstyles: [
          { title: "Textured Crop / French Crop", description: "Keeps sides short while adding texture on top, softening the harsh boundary of the forehead.", suitability: "highly-recommended", styleTag: "Trending & Sharp" },
          { title: "Soft Wispy Bangs / Side Parting", description: "Slightly sweeps across the forehead, diffusing the square symmetry.", suitability: "highly-recommended", styleTag: "Classic Soft" },
          { title: "Long Curls with Volume", description: "Feminine volume around the jawline adds soft curves to contrast the rigid bone structure.", suitability: "recommended", styleTag: "Glamour" },
          { title: "Blunt Bob / Box Cuts", description: "Avoid sharp, straight cuts ending right at the jaw, which heavily emphasize the square profile.", suitability: "avoid", styleTag: "Not Recommended" }
        ],
        beards: [
          { title: "Circle Beard (Goatee + Moustache)", description: "Draws attention to the center, rounding off the chin and softening the strong jaw corners.", suitability: "highly-recommended" },
          { title: "Royale Beard", description: "A floating moustache and chin strip that softens the lower face.", suitability: "recommended" },
          { title: "Heavy Square Beard", description: "Avoid box-cut beards that add thick square mass to the sides of the jaw.", suitability: "avoid" }
        ],
        eyewear: [
          { style: "Round & Oval Frames", description: "Soft, circular frames perfectly counteract and soften the sharp facial angles.", suitability: "excellent" },
          { style: "Aviator / Cat-Eye Styles", description: "Upswept corners draw attention upwards, softening a heavy, structural jawline.", suitability: "excellent" },
          { style: "Sharp Square / Geometric Frames", description: "Rigid angles reinforce the square edges, making features appear overly harsh.", suitability: "avoid" }
        ],
        makeup: [
          { stepNumber: 1, action: "Contour", description: "Contour the four corners of the face: the outer temples of the forehead and the outer corners of the jawline." },
          { stepNumber: 2, action: "Highlight", description: "Highlight the center of the forehead and chin, and add touch of light below the eyes." },
          { stepNumber: 3, action: "Blush", description: "Apply blush in circular sweeps directly on the apples of your cheeks to add soft, round volume." }
        ],
        grooming: [
          { title: "Soften the corners", description: "When styling hair or trimming sideburns, aim for rounded edges rather than hard vertical or blocky lines." },
          { title: "Brow Shaping", description: "An arch that is slightly rounded at the peak is highly flattering to offset jaw angles." }
        ]
      };

    case 'heart':
      return {
        shapeDescription: "An inverted triangle layout with a broad forehead and wide cheekbones that taper smoothly down to a delicate, pointed chin.",
        keyCharacteristics: ["Widest at the forehead and cheekbones", "Pointed, narrow chin profile", "Sometimes accompanied by a widow's peak"],
        hairstyles: [
          { title: "Chin-Length Bob (Textured)", description: "Adds crucial fullness and weight around the narrow jawline, balancing the top-heavy forehead.", suitability: "highly-recommended", styleTag: "Chic Balanced" },
          { title: "Side-Swept Bangs", description: "Slicing diagonally across the forehead minimizes its apparent width.", suitability: "highly-recommended", styleTag: "Casual Elegant" },
          { title: "Messy Quiff with Side Volume", description: "Leaves the top casual while keeping the temples filled out slightly rather than tightly shaved.", suitability: "recommended", styleTag: "Textured Casual" },
          { title: "Slicked Back Undercut", description: "Avoid tight skin fades with high crown spikes, which exaggerate the pointed chin and wide forehead.", suitability: "avoid", styleTag: "Not Recommended" }
        ],
        beards: [
          { title: "Full, Thick Beard", description: "Fills in the hollow space below the chin, creating a stronger, squared lower-face silhouette.", suitability: "highly-recommended" },
          { title: "Hollywoodian Stubble", description: "Keeps stubble dense at the jaw while fading the sideburns.", suitability: "recommended" },
          { title: "Extended Thin Goatee", description: "Avoid narrow, pointed goatees that make the chin look even sharper and more pointed.", suitability: "avoid" }
        ],
        eyewear: [
          { style: "Clubmaster / Browline Styles", description: "Top-heavy frames mirror the face shape while adding lower lens width to ground the chin.", suitability: "excellent" },
          { style: "Rimless or Light-Colored Lenses", description: "Reduces visual weight at the forehead, keeping the eye area light.", suitability: "excellent" },
          { style: "Oversized Heavily Decorated Frames", description: "Adds heavy visual bulk to the top half of the face, making the chin look even narrower.", suitability: "avoid" }
        ],
        makeup: [
          { stepNumber: 1, action: "Contour", description: "Shade the sides of the forehead and the temples to visually narrow the top section." },
          { stepNumber: 2, action: "Contour", description: "Contour the tip of the chin to soften and slightly shorten its pointed appearance." },
          { stepNumber: 3, action: "Highlight", description: "Highlight along the jawline and the sides of the chin to widen the look of the lower jaw." }
        ],
        grooming: [
          { title: "Lower face volume", description: "Whether with beards or hair length, focus on creating volume from the ears down to fill the taper." },
          { title: "Moustache focus", description: "A neat moustache can distract from a heavy forehead and anchor the lower face." }
        ]
      };

    case 'diamond':
      return {
        shapeDescription: "A rare, elegant shape where the cheekbones are the widest part of the face. The forehead and jaw are both narrow and of similar width.",
        keyCharacteristics: ["Cheekbones are exceptionally prominent and wide", "Narrow, tapered forehead", "Narrow, tapered jawline and chin"],
        hairstyles: [
          { title: "Textured Shag / Layered Cut", description: "Slightly messy layers fall near the cheekbones and forehead, softening the angular width.", suitability: "highly-recommended", styleTag: "Retro Modern" },
          { title: "Side Swept Fringe with Volume", description: "Adds width to the narrow forehead while keeping the cheeks framed elegantly.", suitability: "highly-recommended", styleTag: "Polished Classic" },
          { title: "Classic Pompadour", description: "Adds volume on top to balance the cheekbone width.", suitability: "recommended", styleTag: "Gentleman Style" },
          { title: "Super Short Sides Skin Fades", description: "Avoid exposing the temples fully with shaved fades, as it makes the cheekbones pop out excessively.", suitability: "avoid", styleTag: "Not Recommended" }
        ],
        beards: [
          { title: "Full Rounded Beard", description: "Adds volume to the narrow jawline and fills out the cheeks, softening the diamond angles.", suitability: "highly-recommended" },
          { title: "Short Boxed Beard (Faded)", description: "Structures the chin and jaw while blending nicely into the sideburns.", suitability: "recommended" },
          { title: "Soul Patch & Stache Only", description: "Leaves the corners of the jaw bare, which can exaggerate the wide cheekbones.", suitability: "avoid" }
        ],
        eyewear: [
          { style: "Cat-Eye / Upswept Frames", description: "Highlights the cheekbones beautifully while complementing the elegant, narrow temple line.", suitability: "excellent" },
          { style: "Oval / Rounded Frames", description: "Softens the sharp angles of the cheekbones and jawline.", suitability: "excellent" },
          { style: "Oversized Square Frames", description: "Dominates the face and clashes with the narrow forehead and jaw width.", suitability: "avoid" }
        ],
        makeup: [
          { stepNumber: 1, action: "Contour", description: "Contour the outer cheekbones to soften the widest section of the face." },
          { stepNumber: 2, action: "Highlight", description: "Highlight the center of the forehead and the chin to add volume to these narrow zones." },
          { stepNumber: 3, action: "Highlight", description: "Highlight the temples to widen the forehead profile visually." }
        ],
        grooming: [
          { title: "Temple width is key", description: "Keep hair slightly longer at the temples to hide the narrow taper above your cheekbones." },
          { title: "Subtle lines", description: "Avoid sharp angles in beard trims. Rounded styles complement high cheekbones." }
        ]
      };

    case 'oblong':
    case 'rectangular':
    case 'long':
      return {
        shapeDescription: "A face that is significantly longer than it is wide, with a straight vertical profile, high forehead, and structured, elongated jaw.",
        keyCharacteristics: ["Face length is noticeably greater than width", "Straight sides with uniform width", "High forehead and long chin"],
        hairstyles: [
          { title: "Side Part with Fringe / Bangs", description: "Fringes cover a portion of the high forehead, shortening the vertical look instantly.", suitability: "highly-recommended", styleTag: "Smart Casual" },
          { title: "Long Textured Layers", description: "Layers with side-volume fill out the horizontal space and balance the long profile.", suitability: "highly-recommended", styleTag: "Chic Volume" },
          { title: "Slicked Back with Side-Part", description: "Creates lateral flow instead of vertical height.", suitability: "recommended", styleTag: "Professional" },
          { title: "High-Volume Spiky Quiff / High Fades", description: "Adds extreme vertical height, which elongates the face even further.", suitability: "avoid", styleTag: "Not Recommended" }
        ],
        beards: [
          { title: "Full Beard with Wide Sides", description: "Grow sideburns and cheeks thicker to add lateral volume and cut vertical length.", suitability: "highly-recommended" },
          { title: "Short Boxed Beard (Wide cheeks)", description: "Draws horizontal lines along the jawline to create width.", suitability: "recommended" },
          { title: "Long Goatee / Chin Strip", description: "Avoid long goatees that hang down, as they act as a visual extension of the long face.", suitability: "avoid" }
        ],
        eyewear: [
          { style: "Oversized / Tall Frames", description: "Large, deep lenses cover a massive vertical area, making the long face appear shorter.", suitability: "excellent" },
          { style: "Round & Wayfarer Styles", description: "Adds soft, wide proportions that counteract the vertical stretch.", suitability: "excellent" },
          { style: "Small Rectangular Frames", description: "Short lenses emphasize the long distance between eyes, forehead, and chin.", suitability: "avoid" }
        ],
        makeup: [
          { stepNumber: 1, action: "Contour", description: "Contour the hairline at the top of the forehead to visually pull it down." },
          { stepNumber: 2, action: "Contour", description: "Shade the very bottom of the chin to blunt and shorten the vertical length." },
          { stepNumber: 3, action: "Highlight", description: "Highlight above the cheekbones and outwards to the temples to widen the center of the face." }
        ],
        grooming: [
          { title: "Build horizontal mass", description: "Aim for width in hairstyles and beards. Avoid styling products that add height at the crown." },
          { title: "Low forehead line", description: "Let some hair fall naturally onto the forehead to frame the eyes better." }
        ]
      };

    case 'oval':
    default:
      return {
        shapeDescription: "The ideal baseline face shape featuring balanced proportions, a slightly curved jaw, and a length that is about 1.5 times the width.",
        keyCharacteristics: ["Perfectly balanced symmetry", "Slightly narrower jaw than forehead", "No sharp, aggressive corners"],
        hairstyles: [
          { title: "Classic Pompadour / Undercut", description: "Exposes the face's natural symmetry and works beautifully with the balanced proportions.", suitability: "highly-recommended", styleTag: "Dashing & Sleek" },
          { title: "Textured Side-Part", description: "Classic, professional, and enhances the natural soft oval borders.", suitability: "highly-recommended", styleTag: "Executive" },
          { title: "Long Beachy Waves", description: "Falls effortlessly down the sides without altering the balanced outline.", suitability: "recommended", styleTag: "Effortless Chic" },
          { title: "Heavy Forward Fringes", description: "Avoid heavy, blocky bangs that hide the forehead, which can make a balanced face look round.", suitability: "avoid", styleTag: "Not Recommended" }
        ],
        beards: [
          { title: "Designer Stubble (3-Day)", description: "Follows and accentuates the elegant oval jawline without altering its balance.", suitability: "highly-recommended" },
          { title: "Short Boxed Beard", description: "Adds a touch of modern structure without overpowering the symmetrical lines.", suitability: "recommended" },
          { title: "Extreme Long Goatee", description: "Avoid overly long, pointed goatees that spoil the balanced oval symmetry.", suitability: "avoid" }
        ],
        eyewear: [
          { style: "Square / Rectangular Frames", description: "Adds subtle angles to complement the soft balance of the oval shape.", suitability: "excellent" },
          { style: "Geometric / Hexagonal Frames", description: "Highlights the symmetric cheekbones with modern, structural lines.", suitability: "excellent" },
          { style: "Extremely Oversized Frames", description: "Frames that are wider than the face drown out its perfect natural proportions.", suitability: "avoid" }
        ],
        makeup: [
          { stepNumber: 1, action: "Contour", description: "Apply a light contour under the cheekbones (following the natural hollows) to define them." },
          { stepNumber: 2, action: "Highlight", description: "Highlight the cheekbones, the bridge of the nose, and the center of the forehead." },
          { stepNumber: 3, action: "Blush", description: "Sweep blush from the apples of the cheeks up and back toward the hairline." }
        ],
        grooming: [
          { title: "Maintain symmetry", description: "Your face shape is a versatile canvas. Avoid excessive asymmetries that pull features out of balance." },
          { title: "Neat sideburns", description: "Keep sideburns cut to mid-ear level to frame the face cleanly." }
        ]
      };
  }
};
