import { useState, useEffect, useMemo } from 'react';
import { motion } from 'framer-motion';
import { Filter, RefreshCw } from 'lucide-react';
import { useSearchParams } from 'react-router-dom';
import { Layout } from '@/components/layout/Layout';
import { ProductCard } from '@/components/shop/ProductCard';
import { productService, ProductFilters } from '@/services/products';
import { brandService } from '@/services/brands';
import { collectionService } from '@/services/collections';
import { productToWatch } from '@/lib/productAdapter';
import { getActiveMegaSale, getMegaSaleProducts, calculateFinalPrice } from '@/services/discounts';
import { Watch } from '@/data/watches';
import { Button } from '@/components/ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Checkbox } from '@/components/ui/checkbox';
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger } from '@/components/ui/sheet';
import { useRefresh } from '@/hooks/useRefresh';

const Shop = () => {
  const [searchParams] = useSearchParams();
  const [watches, setWatches] = useState<Watch[]>([]);
  const [brands, setBrands] = useState<Array<{ id: string; name: string }>>([]);
  const [collections, setCollections] = useState<Array<{ id: string; name: string; slug: string }>>([]);
  const [selectedBrands, setSelectedBrands] = useState<string[]>([]);
  const [selectedCollections, setSelectedCollections] = useState<string[]>([]);
  const [sortBy, setSortBy] = useState('featured');
  const [priceRange, setPriceRange] = useState<string>('all');
  const [showMegaSaleOnly, setShowMegaSaleOnly] = useState(false);
  const [loading, setLoading] = useState(true);

  const loadData = async () => {
    try {
      setLoading(true);
      const [productsData, brandsData, collectionsData] = await Promise.all([
        productService.getAll(),
        brandService.getAll(),
        collectionService.getAll(),
      ]);

      setBrands(brandsData);
      setCollections(collectionsData);

        // Handle URL params
        const brandParam = searchParams.get('brand');
        const collectionParam = searchParams.get('collection');
        const filterParam = searchParams.get('filter');
        if (brandParam) setSelectedBrands([brandParam]);
        if (collectionParam) {
          const collection = collectionsData.find(c => c.slug === collectionParam || c.id === collectionParam);
          if (collection) setSelectedCollections([collection.id]);
        }
        if (filterParam === 'mega_sale') {
          setShowMegaSaleOnly(true);
        }

        // Calculate mega sale pricing for all products
        const megaSale = await getActiveMegaSale();
        if (megaSale) {
          const productsWithPricing = await Promise.all(
            productsData.map(async (product) => {
              const pricing = await calculateFinalPrice(product);
              return productToWatch(product, {
                megaSalePrice: pricing.megaSalePrice || undefined,
                originalPrice: pricing.originalPrice || product.price,
              });
            })
          );
          setWatches(productsWithPricing);
        } else {
          setWatches(productsData.map(productToWatch));
        }
      } catch (error) {
        console.error('Error loading shop data:', error);
      } finally {
        setLoading(false);
      }
    };

  useEffect(() => {
    loadData();
  }, [searchParams]);

  // Auto-refresh every 30 seconds to sync with admin changes
  useRefresh(loadData, { interval: 30000, enabled: true });

  const filteredWatches = useMemo(() => {
    let filtered = [...watches];

    // Filter by mega sale first
    if (showMegaSaleOnly) {
      filtered = filtered.filter((w) => w.megaSalePrice !== undefined);
    }

    if (selectedBrands.length > 0) {
      const selectedBrandNames = brands
        .filter(b => selectedBrands.includes(b.id))
        .map(b => b.name);
      filtered = filtered.filter((w) => selectedBrandNames.includes(w.brand));
    }

    if (selectedCollections.length > 0) {
      const selectedCollectionSlugs = collections
        .filter(c => selectedCollections.includes(c.id))
        .map(c => c.slug);
      filtered = filtered.filter((w) => selectedCollectionSlugs.includes(w.collection));
    }

    if (priceRange !== 'all') {
      const [min, max] = priceRange.split('-').map(Number);
      filtered = filtered.filter((w) => {
        const price = w.megaSalePrice || w.salePrice || w.price;
        return max ? price >= min && price <= max : price >= min;
      });
    }

    switch (sortBy) {
      case 'price-asc':
        filtered.sort((a, b) => {
          const priceA = a.megaSalePrice || a.salePrice || a.price;
          const priceB = b.megaSalePrice || b.salePrice || b.price;
          return priceA - priceB;
        });
        break;
      case 'price-desc':
        filtered.sort((a, b) => {
          const priceA = a.megaSalePrice || a.salePrice || a.price;
          const priceB = b.megaSalePrice || b.salePrice || b.price;
          return priceB - priceA;
        });
        break;
      case 'newest':
        filtered.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
        break;
      case 'name':
        filtered.sort((a, b) => a.name.localeCompare(b.name));
        break;
    }

    return filtered;
  }, [watches, selectedBrands, selectedCollections, sortBy, priceRange, showMegaSaleOnly]);

  const toggleBrand = (brandId: string) => {
    setSelectedBrands((prev) =>
      prev.includes(brandId) ? prev.filter((b) => b !== brandId) : [...prev, brandId]
    );
  };

  const toggleCollection = (collectionId: string) => {
    setSelectedCollections((prev) =>
      prev.includes(collectionId) ? prev.filter((c) => c !== collectionId) : [...prev, collectionId]
    );
  };

  const FilterSidebar = () => (
    <div className="space-y-8 p-6 bg-charcoal rounded-lg border border-gold/10">
      <div>
        <h3 className="text-cream font-semibold mb-5 text-lg">Brands</h3>
        <div className="space-y-3">
          {brands.map((brand) => (
            <label key={brand.id} className="flex items-center gap-3 cursor-pointer group py-1.5 px-2 rounded-md hover:bg-obsidian/50 transition-colors duration-200">
              <Checkbox
                checked={selectedBrands.includes(brand.id)}
                onCheckedChange={() => toggleBrand(brand.id)}
                className="border-gold/30 data-[state=checked]:bg-gold data-[state=checked]:border-gold"
              />
              <span className="text-cream/70 group-hover:text-gold transition-colors duration-200">{brand.name}</span>
            </label>
          ))}
        </div>
      </div>

      <div>
        <h3 className="text-cream font-semibold mb-5 text-lg">Collections</h3>
        <div className="space-y-3">
          {collections.map((collection) => (
            <label key={collection.id} className="flex items-center gap-3 cursor-pointer group py-1.5 px-2 rounded-md hover:bg-obsidian/50 transition-colors duration-200">
              <Checkbox
                checked={selectedCollections.includes(collection.id)}
                onCheckedChange={() => toggleCollection(collection.id)}
                className="border-gold/30 data-[state=checked]:bg-gold data-[state=checked]:border-gold"
              />
              <span className="text-cream/70 group-hover:text-gold transition-colors duration-200">{collection.name}</span>
            </label>
          ))}
        </div>
      </div>

      <div>
        <h3 className="text-cream font-semibold mb-5 text-lg">Price Range</h3>
        <Select value={priceRange} onValueChange={setPriceRange}>
          <SelectTrigger className="bg-obsidian border-gold/20 text-cream hover:border-gold/40 transition-colors">
            <SelectValue placeholder="All Prices" />
          </SelectTrigger>
          <SelectContent className="bg-charcoal border-gold/20">
            <SelectItem value="all">All Prices</SelectItem>
            <SelectItem value="0-300000">Under ₨300,000</SelectItem>
            <SelectItem value="300000-1500000">₨300,000 - ₨1,500,000</SelectItem>
            <SelectItem value="1500000-3000000">₨1,500,000 - ₨3,000,000</SelectItem>
            <SelectItem value="3000000-15000000">₨3,000,000 - ₨15,000,000</SelectItem>
            <SelectItem value="15000000-">₨15,000,000+</SelectItem>
          </SelectContent>
        </Select>
      </div>

      <div>
        <h3 className="text-cream font-semibold mb-5 text-lg">Special Offers</h3>
        <label className="flex items-center gap-3 cursor-pointer group py-1.5 px-2 rounded-md hover:bg-obsidian/50 transition-colors duration-200">
          <Checkbox
            checked={showMegaSaleOnly}
            onCheckedChange={(checked) => setShowMegaSaleOnly(checked === true)}
            className="border-gold/30 data-[state=checked]:bg-red-500 data-[state=checked]:border-red-500"
          />
          <span className="text-cream/70 group-hover:text-gold transition-colors duration-200 flex items-center gap-2">
            <span className="bg-red-500 text-white text-xs font-bold px-2 py-0.5 rounded">MEGA SALE</span>
            Only
          </span>
        </label>
      </div>

      <Button
        variant="gold-outline"
        className="w-full mt-6"
        onClick={() => {
          setSelectedBrands([]);
          setSelectedCollections([]);
          setPriceRange('all');
          setShowMegaSaleOnly(false);
        }}
      >
        Clear Filters
      </Button>
    </div>
  );

  return (
    <Layout>
      <div className="pt-24 pb-16">
        <div className="container mx-auto px-4">
          {/* Header */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-center mb-12"
          >
            <h1 className="text-4xl md:text-5xl font-display font-bold text-cream mb-4">
              Our Collection
            </h1>
            <p className="text-cream/60 max-w-2xl mx-auto">
              Explore our curated selection of luxury timepieces from the world's most prestigious brands.
            </p>
          </motion.div>

          <div className="flex gap-8">
            {/* Desktop Sidebar */}
            <aside className="hidden lg:block w-72 flex-shrink-0">
              <div className="sticky top-28">
                <FilterSidebar />
              </div>
            </aside>

            {/* Main Content */}
            <div className="flex-1">
              {/* Toolbar */}
              <div className="flex items-center justify-between mb-10 pb-6 border-b border-gold/10">
                <p className="text-cream/60 text-sm">
                  Showing <span className="text-gold font-semibold">{filteredWatches.length}</span> of <span className="text-gold font-semibold">{watches.length}</span> watches
                </p>

                <div className="flex items-center gap-4">
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={loadData}
                    className="text-cream/60 hover:text-gold"
                    title="Refresh products"
                  >
                    <RefreshCw className="w-4 h-4" />
                  </Button>
                  {/* Mobile Filter */}
                  <Sheet>
                    <SheetTrigger asChild>
                      <Button variant="gold-outline" size="sm" className="lg:hidden">
                        <Filter className="w-4 h-4 mr-2" />
                        Filters
                      </Button>
                    </SheetTrigger>
                    <SheetContent side="left" className="bg-obsidian border-gold/10 w-80">
                      <SheetHeader>
                        <SheetTitle className="text-cream">Filters</SheetTitle>
                      </SheetHeader>
                      <div className="mt-6">
                        <FilterSidebar />
                      </div>
                    </SheetContent>
                  </Sheet>

                  <Select value={sortBy} onValueChange={setSortBy}>
                    <SelectTrigger className="w-[200px] bg-charcoal border-gold/20 text-cream hover:border-gold/40 transition-colors">
                      <SelectValue placeholder="Sort by" />
                    </SelectTrigger>
                    <SelectContent className="bg-charcoal border-gold/20">
                      <SelectItem value="featured">Featured</SelectItem>
                      <SelectItem value="newest">Newest</SelectItem>
                      <SelectItem value="price-asc">Price: Low to High</SelectItem>
                      <SelectItem value="price-desc">Price: High to Low</SelectItem>
                      <SelectItem value="name">Name</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>

              {/* Products Grid */}
              {loading ? (
                <div className="text-center py-20">
                  <p className="text-cream/60 text-lg">Loading products...</p>
                </div>
              ) : (
                <>
                  <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-8">
                    {filteredWatches.map((watch) => (
                      <ProductCard key={watch.id} watch={watch} />
                    ))}
                  </div>

                  {filteredWatches.length === 0 && (
                    <div className="text-center py-20">
                      <p className="text-cream/60 text-lg mb-4">No watches match your filters.</p>
                      <Button
                        variant="gold-outline"
                        onClick={() => {
                          setSelectedBrands([]);
                          setSelectedCollections([]);
                          setPriceRange('all');
                        }}
                      >
                        Clear Filters
                      </Button>
                    </div>
                  )}
                </>
              )}
            </div>
          </div>
        </div>
      </div>
    </Layout>
  );
};

export default Shop;
