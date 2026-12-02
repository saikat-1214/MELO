const CATEGORY_COVERS: Record<string, string> = {
  'festivals-culture': 'bg-[linear-gradient(135deg,#FEDA75,#FA7E1E,#D62976)]',
  'sports-fitness': 'bg-[linear-gradient(135deg,#0095F6,#00C2A8)]',
  'travel-outdoors': 'bg-[linear-gradient(135deg,#2E7D32,#9CCC65)]',
  'food-cafes': 'bg-[linear-gradient(135deg,#FA7E1E,#FF3040)]',
  'gaming-tech': 'bg-[linear-gradient(135deg,#4F5BD5,#962FBF)]',
  'arts-literature': 'bg-[linear-gradient(135deg,#D62976,#962FBF)]',
};

const DEFAULT_COVER = 'bg-[linear-gradient(45deg,#FEDA75,#FA7E1E,#D62976,#962FBF,#4F5BD5)]';

export const categoryCover = (slug?: string | null): string =>
  (slug && CATEGORY_COVERS[slug]) || DEFAULT_COVER;
