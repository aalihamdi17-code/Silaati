
const GOOGLE_SEARCH_API_KEY = typeof process !== 'undefined' ? process.env.GOOGLE_SEARCH_API_KEY : '';
const GOOGLE_SEARCH_CX = typeof process !== 'undefined' ? process.env.GOOGLE_SEARCH_CX : '';

export async function fetchProductImage(productName: string): Promise<string | null> {
  // We will call our own server-side API to keep the key safe
  try {
    const response = await fetch(`/api/image-search?q=${encodeURIComponent(productName)}`);
    if (!response.ok) throw new Error('Search failed');
    const data = await response.json();
    return data.imageUrl || null;
  } catch (error) {
    console.error('Error fetching product image:', error);
    return null;
  }
}
