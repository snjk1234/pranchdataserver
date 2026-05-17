import { create } from 'zustand';
import { Branch, Brand, Region, DashboardStats, BranchInput, Asset, BranchStatus } from '../../types';
import { isSupabaseConfigured, supabase } from '../supabase/client';

interface BranchState {
  branches: Branch[];
  brands: Brand[];
  regions: Region[];
  isLoading: boolean;
  error: string | null;
  isAdminMode: boolean; // Simulates admin role in local/fallback mode
  
  // Actions
  fetchBrands: () => Promise<Brand[]>;
  fetchRegions: () => Promise<Region[]>;
  fetchBranches: () => Promise<Branch[]>;
  addBranch: (input: BranchInput) => Promise<Branch | null>;
  updateBranch: (id: string, updates: Partial<Branch> & { assets?: Partial<Asset> }) => Promise<Branch | null>;
  closeBranch: (id: string) => Promise<boolean>;
  reopenBranch: (id: string) => Promise<boolean>;
  deleteBranch: (id: string) => Promise<boolean>;
  toggleAdminMode: () => void;
  
  // Stats
  getStats: () => DashboardStats;
}

// Initial Mock Seed Data matching the updated Postgres database schema exactly
const MOCK_BRANDS: Brand[] = [
  { id: 'b1', name: 'Franchis', code_range_start: 1000, code_range_end: 1999, requires_extended_info: true, created_at: new Date().toISOString() },
  { id: 'b2', name: 'JOMLA', code_range_start: 2000, code_range_end: 2999, requires_extended_info: true, created_at: new Date().toISOString() },
  { id: 'b3', name: 'Florina', code_range_start: 3000, code_range_end: 3999, requires_extended_info: true, created_at: new Date().toISOString() },
  { id: 'b4', name: 'Distributor', code_range_start: 4000, code_range_end: 4999, requires_extended_info: false, created_at: new Date().toISOString() },
  { id: 'b5', name: 'Skechers', code_range_start: 5000, code_range_end: 5999, requires_extended_info: false, created_at: new Date().toISOString() },
  { id: 'b6', name: 'Filanto', code_range_start: 6000, code_range_end: 6999, requires_extended_info: true, created_at: new Date().toISOString() },
];

const MOCK_REGIONS: Region[] = [
  { id: 'r1', name: 'Riyadh Central', area_code: 'RUH-01', created_at: new Date().toISOString() },
  { id: 'r2', name: 'Jeddah Coast', area_code: 'JED-02', created_at: new Date().toISOString() },
  { id: 'r3', name: 'Eastern Province', area_code: 'DMM-03', created_at: new Date().toISOString() },
  { id: 'r4', name: 'Northern Zone', area_code: 'NEOM-04', created_at: new Date().toISOString() },
];

const MOCK_BRANCHES: Branch[] = [
  {
    id: 'br1',
    brand_id: 'b5', // Skechers
    region_id: 'r1', // Riyadh Central
    arabic_name: 'فرع العليا سكيتشرز',
    english_name: 'Olaya Skechers',
    branch_number: 5000,
    tax_number: null,
    street: null,
    city: null,
    status: 'opened',
    created_at: new Date(Date.now() - 10 * 24 * 3600 * 1000).toISOString(),
    updated_at: new Date(Date.now() - 10 * 24 * 3600 * 1000).toISOString(),
  },
  {
    id: 'br2',
    brand_id: 'b1', // Franchis
    region_id: 'r2', // Jeddah Coast
    arabic_name: 'فرع الحمراء فرانسيس',
    english_name: 'Hamra Franchis',
    branch_number: 1000,
    tax_number: '310123456789012',
    street: 'شارع فلسطين',
    city: 'جدة',
    status: 'opened',
    created_at: new Date(Date.now() - 5 * 24 * 3600 * 1000).toISOString(),
    updated_at: new Date(Date.now() - 5 * 24 * 3600 * 1000).toISOString(),
  },
  {
    id: 'br3',
    brand_id: 'b2', // JOMLA
    region_id: 'r3', // Eastern Province
    arabic_name: 'فرع الدمام جملة',
    english_name: 'Dammam JOMLA',
    branch_number: 2000,
    tax_number: '320987654321098',
    street: 'شارع الخليج',
    city: 'الدمام',
    status: 'closed',
    created_at: new Date(Date.now() - 30 * 24 * 3600 * 1000).toISOString(),
    updated_at: new Date(Date.now() - 2 * 24 * 3600 * 1000).toISOString(),
    closed_at: new Date(Date.now() - 2 * 24 * 3600 * 1000).toISOString(),
  },
  {
    id: 'br4',
    brand_id: 'b6', // Filanto
    region_id: 'r4', // Northern Zone
    arabic_name: 'فرع نيوم فيلانتو',
    english_name: 'Neom Filanto',
    branch_number: 6000,
    tax_number: '330456123789456',
    street: 'ميدان الابتكار',
    city: 'نيوم',
    status: 'pending',
    created_at: new Date(Date.now() - 1 * 24 * 3600 * 1000).toISOString(),
    updated_at: new Date(Date.now() - 1 * 24 * 3600 * 1000).toISOString(),
  }
];

const MOCK_ASSETS: Asset[] = [
  {
    id: 'as1',
    branch_id: 'br1',
    big_printer_name: 'OLAYBIGPRIN1',
    small_printer_name: 'OLAYSPRI',
    serial_number: 'SN-SKECH-58742',
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
  },
  {
    id: 'as2',
    branch_id: 'br2',
    big_printer_name: 'HAMRBIGPRIN1',
    small_printer_name: 'HAMRSPRI',
    serial_number: 'SN-FRAN-98214',
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
  },
  {
    id: 'as3',
    branch_id: 'br3',
    big_printer_name: 'DAMMBIGPRIN1',
    small_printer_name: 'DAMMSPRI',
    serial_number: 'SN-JOMLA-11234',
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
  },
  {
    id: 'as4',
    branch_id: 'br4',
    big_printer_name: 'NEOMBIGPRIN1',
    small_printer_name: 'NEOMSPRI',
    serial_number: 'SN-FILAN-60291',
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
  }
];

export const useBranchStore = create<BranchState>((set, get) => {
  // Local storage helpers
  const getLocalStorage = <T>(key: string, fallback: T): T => {
    if (typeof window === 'undefined') return fallback;
    const item = localStorage.getItem(key);
    return item ? JSON.parse(item) : fallback;
  };

  const setLocalStorage = <T>(key: string, value: T) => {
    if (typeof window !== 'undefined') {
      localStorage.setItem(key, JSON.stringify(value));
    }
  };

  return {
    branches: [],
    brands: [],
    regions: [],
    isLoading: false,
    error: null,
    isAdminMode: true, // Default to true so user can edit printer names in mock mode easily

    toggleAdminMode: () => {
      set(state => ({ isAdminMode: !state.isAdminMode }));
    },

    fetchBrands: async () => {
      set({ isLoading: true });
      try {
        if (isSupabaseConfigured()) {
          const { data, error } = await supabase.from('brands').select('*').order('name');
          if (error) throw error;
          set({ brands: data || [], isLoading: false });
          return data || [];
        } else {
          const brands = getLocalStorage<Brand[]>('branch_mgmt_brands_v2', MOCK_BRANDS);
          setLocalStorage('branch_mgmt_brands_v2', brands);
          set({ brands, isLoading: false });
          return brands;
        }
      } catch (err: any) {
        set({ error: err.message, isLoading: false });
        return [];
      }
    },

    fetchRegions: async () => {
      set({ isLoading: true });
      try {
        if (isSupabaseConfigured()) {
          const { data, error } = await supabase.from('regions').select('*').order('name');
          if (error) throw error;
          set({ regions: data || [], isLoading: false });
          return data || [];
        } else {
          const regions = getLocalStorage<Region[]>('branch_mgmt_regions_v2', MOCK_REGIONS);
          setLocalStorage('branch_mgmt_regions_v2', regions);
          set({ regions, isLoading: false });
          return regions;
        }
      } catch (err: any) {
        set({ error: err.message, isLoading: false });
        return [];
      }
    },

    fetchBranches: async () => {
      set({ isLoading: true });
      try {
        if (isSupabaseConfigured()) {
          // Fetch branches, joined with brands, regions, and assets
          const { data, error } = await supabase
            .from('branches')
            .select('*, brands(*), regions(*), assets(*)')
            .order('created_at', { ascending: false });
          if (error) throw error;
          
          const mapped = (data || []).map((b: any) => ({
            ...b,
            brands: b.brands,
            regions: b.regions,
            assets: b.assets
          })) as Branch[];
          
          set({ branches: mapped, isLoading: false });
          return mapped;
        } else {
          // Local Fallback Mode
          const branches = getLocalStorage<Branch[]>('branch_mgmt_branches_v2', MOCK_BRANCHES);
          const assets = getLocalStorage<Asset[]>('branch_mgmt_assets_v2', MOCK_ASSETS);
          const brands = getLocalStorage<Brand[]>('branch_mgmt_brands_v2', MOCK_BRANDS);
          const regions = getLocalStorage<Region[]>('branch_mgmt_regions_v2', MOCK_REGIONS);

          // Save current structures
          setLocalStorage('branch_mgmt_branches_v2', branches);
          setLocalStorage('branch_mgmt_assets_v2', assets);

          // Hydrate relations
          const hydrated = branches.map(b => ({
            ...b,
            brands: brands.find(brand => brand.id === b.brand_id),
            regions: regions.find(region => region.id === b.region_id),
            assets: assets.find(asset => asset.branch_id === b.id)
          }));

          set({ branches: hydrated, isLoading: false });
          return hydrated;
        }
      } catch (err: any) {
        set({ error: err.message, isLoading: false });
        return [];
      }
    },

    addBranch: async (input: BranchInput) => {
      set({ isLoading: true });
      try {
        if (isSupabaseConfigured()) {
          // Real Supabase Atomic Save via RPC Transaction
          const { data, error } = await supabase.rpc('create_branch_with_assets', {
            p_brand_id: input.brand_id,
            p_region_id: input.region_id,
            p_arabic_name: input.arabic_name,
            p_english_name: input.english_name,
            p_tax_number: input.tax_number || null,
            p_street: input.street || null,
            p_city: input.city || null,
            p_status: input.status,
            p_big_printer_name: input.big_printer_name,
            p_small_printer_name: input.small_printer_name,
            p_serial_number: input.serial_number
          });

          if (error) throw error;
          
          // Re-fetch branches to sync full joins
          await get().fetchBranches();
          set({ isLoading: false });
          return null; // Will be read from hydrated store
        } else {
          // Simulated Local Fallback Transaction
          const branches = getLocalStorage<Branch[]>('branch_mgmt_branches_v2', MOCK_BRANCHES);
          const assets = getLocalStorage<Asset[]>('branch_mgmt_assets_v2', MOCK_ASSETS);
          const brands = get().brands;
          const regions = get().regions;

          const brand = brands.find(b => b.id === input.brand_id);
          const region = regions.find(r => r.id === input.region_id);
          if (!brand || !region) throw new Error('العلامة التجارية أو المنطقة غير صالحة');

          // Check big printer uniqueness locally
          const isPrinterTaken = assets.some(a => a.big_printer_name.toUpperCase() === input.big_printer_name.toUpperCase());
          if (isPrinterTaken) throw new Error('اسم الطابعة الكبيرة هذا مستخدم بالفعل في فرع آخر!');

          // Calculate secure local auto-incrementing branch number based on brand code ranges
          const brandBranches = branches.filter(b => b.brand_id === brand.id);
          const maxBranchNum = brandBranches.length > 0 
            ? Math.max(...brandBranches.map(b => b.branch_number)) 
            : brand.code_range_start - 1;
          const nextBranchNumber = maxBranchNum + 1;

          if (nextBranchNumber > brand.code_range_end) {
            throw new Error(`عذراً، تم تجاوز النطاق المسموح به لأرقام الفروع لهذه العلامة (الحد الأقصى: ${brand.code_range_end})`);
          }

          const branchId = 'br_' + Math.random().toString(36).substring(2, 11);
          
          // Create simulated branch record
          const newBranch: Branch = {
            id: branchId,
            brand_id: input.brand_id,
            region_id: input.region_id,
            arabic_name: input.arabic_name,
            english_name: input.english_name,
            branch_number: nextBranchNumber,
            tax_number: input.tax_number || null,
            street: input.street || null,
            city: input.city || null,
            status: input.status,
            created_at: new Date().toISOString(),
            updated_at: new Date().toISOString(),
          };

          // Create simulated asset record
          const newAsset: Asset = {
            id: 'as_' + Math.random().toString(36).substring(2, 11),
            branch_id: branchId,
            big_printer_name: input.big_printer_name.toUpperCase(),
            small_printer_name: input.small_printer_name.toUpperCase(),
            serial_number: input.serial_number,
            created_at: new Date().toISOString(),
            updated_at: new Date().toISOString(),
          };

          const updatedBranches = [newBranch, ...branches];
          const updatedAssets = [newAsset, ...assets];

          setLocalStorage('branch_mgmt_branches_v2', updatedBranches);
          setLocalStorage('branch_mgmt_assets_v2', updatedAssets);

          // Update runtime store state (hydrated)
          const hydratedNewBranch = {
            ...newBranch,
            brands: brand,
            regions: region,
            assets: newAsset
          };

          set(state => ({
            branches: [hydratedNewBranch, ...state.branches],
            isLoading: false
          }));

          return hydratedNewBranch;
        }
      } catch (err: any) {
        set({ error: err.message, isLoading: false });
        throw err;
      }
    },

    updateBranch: async (id: string, updates: Partial<Branch> & { assets?: Partial<Asset> }) => {
      set({ isLoading: true });
      try {
        const currentBranch = get().branches.find(b => b.id === id);
        if (!currentBranch) throw new Error('الفرع غير موجود');

        // RLS Sim Check: Block updates on closed branches unless admin
        if (currentBranch.status === 'closed' && !get().isAdminMode) {
          throw new Error('قيد الأمان (RLS): لا يمكن تعديل الفروع المغلقة حالياً.');
        }

        const { assets: assetUpdates, ...branchUpdates } = updates;

        if (isSupabaseConfigured()) {
          // Real Supabase updates
          // 1. Update branches table
          if (Object.keys(branchUpdates).length > 0) {
            const { error } = await supabase.from('branches').update(branchUpdates).eq('id', id);
            if (error) throw error;
          }

          // 2. Update assets table
          if (assetUpdates && Object.keys(assetUpdates).length > 0) {
            // Check Immutability if user is not admin
            if (
              (assetUpdates.big_printer_name || assetUpdates.small_printer_name) &&
              !get().isAdminMode
            ) {
              // Real DB trigger will block it, but let's check beforehand for smooth UX
              throw new Error('غير مسموح بتعديل أسماء الطابعات لغير المدراء.');
            }

            const { error } = await supabase.from('assets').update(assetUpdates).eq('branch_id', id);
            if (error) throw error;
          }

          await get().fetchBranches();
          set({ isLoading: false });
          return null;
        } else {
          // Local Storage Mode
          const branches = getLocalStorage<Branch[]>('branch_mgmt_branches_v2', MOCK_BRANCHES);
          const assets = getLocalStorage<Asset[]>('branch_mgmt_assets_v2', MOCK_ASSETS);

          const bIndex = branches.findIndex(b => b.id === id);
          if (bIndex === -1) throw new Error('Branch not found');

          // Immutability simulated check
          if (assetUpdates && (assetUpdates.big_printer_name || assetUpdates.small_printer_name)) {
            const oldAsset = assets.find(a => a.branch_id === id);
            if (oldAsset) {
              const bigChanged = assetUpdates.big_printer_name && assetUpdates.big_printer_name !== oldAsset.big_printer_name;
              const smallChanged = assetUpdates.small_printer_name && assetUpdates.small_printer_name !== oldAsset.small_printer_name;
              if ((bigChanged || smallChanged) && !get().isAdminMode) {
                throw new Error('قيد النظام: لا يمكنك تعديل أسماء الطابعات بعد الإنشاء إلا بصلاحيات مدير (Admin).');
              }
            }
          }

          // Apply branch updates
          const oldBranch = branches[bIndex];
          const newBranch = {
            ...oldBranch,
            ...branchUpdates,
            updated_at: new Date().toISOString()
          } as Branch;

          if (branchUpdates.status === 'closed' && oldBranch.status !== 'closed') {
            newBranch.closed_at = new Date().toISOString();
          } else if (branchUpdates.status === 'opened' || branchUpdates.status === 'pending') {
            newBranch.closed_at = null;
          }

          branches[bIndex] = newBranch;
          setLocalStorage('branch_mgmt_branches_v2', branches);

          // Apply asset updates
          let updatedAssetObj: Asset | undefined;
          if (assetUpdates) {
            const aIndex = assets.findIndex(a => a.branch_id === id);
            if (aIndex !== -1) {
              const oldAsset = assets[aIndex];
              const newAsset = {
                ...oldAsset,
                ...assetUpdates,
                updated_at: new Date().toISOString()
              } as Asset;
              assets[aIndex] = newAsset;
              updatedAssetObj = newAsset;
              setLocalStorage('branch_mgmt_assets_v2', assets);
            }
          }

          // Hydrate and update state
          const brandObj = get().brands.find(b => b.id === newBranch.brand_id);
          const regionObj = get().regions.find(r => r.id === newBranch.region_id);
          const finalAsset = updatedAssetObj || assets.find(a => a.branch_id === id);

          const hydratedBranch = {
            ...newBranch,
            brands: brandObj,
            regions: regionObj,
            assets: finalAsset
          };

          set(state => ({
            branches: state.branches.map(b => b.id === id ? hydratedBranch : b),
            isLoading: false
          }));

          return hydratedBranch;
        }
      } catch (err: any) {
        set({ error: err.message, isLoading: false });
        throw err;
      }
    },

    closeBranch: async (id: string) => {
      try {
        await get().updateBranch(id, { status: 'closed' });
        return true;
      } catch (err) {
        return false;
      }
    },

    reopenBranch: async (id: string) => {
      try {
        await get().updateBranch(id, { status: 'opened' });
        return true;
      } catch (err) {
        return false;
      }
    },

    deleteBranch: async (id: string) => {
      set({ isLoading: true });
      try {
        if (isSupabaseConfigured()) {
          const { error } = await supabase.from('branches').delete().eq('id', id);
          if (error) throw error;
          
          set(state => ({
            branches: state.branches.filter(b => b.id !== id),
            isLoading: false
          }));
          return true;
        } else {
          const branches = getLocalStorage<Branch[]>('branch_mgmt_branches_v2', MOCK_BRANCHES);
          const assets = getLocalStorage<Asset[]>('branch_mgmt_assets_v2', MOCK_ASSETS);

          const filteredBranches = branches.filter(b => b.id !== id);
          const filteredAssets = assets.filter(a => a.branch_id !== id);

          setLocalStorage('branch_mgmt_branches_v2', filteredBranches);
          setLocalStorage('branch_mgmt_assets_v2', filteredAssets);

          set(state => ({
            branches: state.branches.filter(b => b.id !== id),
            isLoading: false
          }));
          return true;
        }
      } catch (err: any) {
        set({ error: err.message, isLoading: false });
        return false;
      }
    },

    getStats: () => {
      const branches = get().branches;
      const brands = get().brands;
      const regions = get().regions;

      const totalBranches = branches.length;
      const activeBranches = branches.filter(b => b.status === 'opened').length;
      const closedBranches = branches.filter(b => b.status === 'closed').length;

      const branchesByBrand = brands.map(brand => {
        const count = branches.filter(b => b.brand_id === brand.id).length;
        return { name: brand.name, count };
      }).filter(b => b.count > 0);

      const branchesByRegion = regions.map(region => {
        const count = branches.filter(b => b.region_id === region.id).length;
        return { name: region.name, count };
      }).filter(r => r.count > 0);

      return {
        totalBranches,
        activeBranches,
        closedBranches,
        totalBrands: brands.length,
        totalRegions: regions.length,
        branchesByBrand,
        branchesByRegion
      };
    }
  };
});
