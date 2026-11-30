
import React, {
  useCallback,
  useEffect,
  useRef,
  useState,
} from "react";
import {
  View,
  Text,
  Image,
  FlatList,
  TextInput,
  ScrollView,
  StyleSheet,
  Pressable,
  StatusBar,
  ActivityIndicator,
  Modal,
   Platform,
  useWindowDimensions,
} from "react-native";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { useRouter, useFocusEffect } from "expo-router";
import { getProducts, type Product } from "@/services/productService";
import { authClient,useSession } from "@/lib/auth-client";
import {
  getAdminProfile,
  type AdminProfile,
} from "@/services/adminService";

type Tab =
  | "Home"
  | "All Products"
  | "Categories"
  | "Wishlist"
  | "Cart"
  | "Account";


const categories = [
  { name: "Grocery", bn: "মুদিপণ্য", icon: "🛒" },
  { name: "Fashion", bn: "পোশাক", icon: "👕" },
  { name: "Electronics", bn: "ইলেকট্রনিক্স", icon: "📱" },
  { name: "Beauty", bn: "রূপচর্চা", icon: "💄" },
  { name: "Home", bn: "ঘর ও আসবাব", icon: "🏠" },
  { name: "Baby & Kids", bn: "শিশু পণ্য", icon: "🧸" },
  { name: "Stationery", bn: "শিক্ষা সামগ্রী", icon: "📚" },
  { name: "Cleaning", bn: "পরিচ্ছন্নতা", icon: "🧹" },
];

const CART_STORAGE_KEY = "@inderjani_cart";
const WISHLIST_STORAGE_KEY = "@inderjani_wishlist";

export default function HomeScreen() {
   const { width: screenWidth } = useWindowDimensions();
   const popularCardWidth = Math.min(screenWidth, 1200);

  const isMobile = screenWidth < 600;
  const isTablet = screenWidth >= 600 && screenWidth < 1024;
  const isLaptop = screenWidth >= 1024 && screenWidth < 1440;
  const isDesktop = screenWidth >= 1440;
  const router = useRouter();
  const { data: session } = useSession();

const isLoggedIn = !!session?.user;
  const [adminProfile, setAdminProfile] =
  useState<AdminProfile | null>(null);
  const [logoutModalVisible, setLogoutModalVisible] = useState(false);
const [isLoggingOut, setIsLoggingOut] = useState(false);
  const [activeTab, setActiveTab] = useState<Tab>("Home");
  const [search, setSearch] = useState("");
  const [activeCategory, setActiveCategory] = useState("All");
const [cart, setCart] = useState<Record<string, number>>({});
useFocusEffect(
  useCallback(() => {
    let active = true;

    const refreshCart = async () => {
      try {
        const savedCart = await AsyncStorage.getItem("@inderjani_cart");

        if (active && savedCart !== null) {
          const parsedCart = JSON.parse(savedCart);

          if (
            parsedCart &&
            typeof parsedCart === "object" &&
            !Array.isArray(parsedCart)
          ) {
            setCart(parsedCart);
          }
        }
      } catch (error) {
        console.error("Failed to refresh cart:", error);
      }
    };

    refreshCart();

    return () => {
      active = false;
    };
  }, [])
);
const [wishlist, setWishlist] = useState<string[]>([]);
const [isStorageReady, setIsStorageReady] = useState(false);
const [products, setProducts] = useState<Product[]>([]);
const popularProducts = products.slice(0, 5);

const popularSliderRef = useRef<FlatList<Product>>(null);

const [popularIndex, setPopularIndex] = useState(0);
const popularIndexRef = useRef(0);

const [popularSliderWidth, setPopularSliderWidth] = useState(0);
useEffect(() => {
  if (popularProducts.length <= 1 || popularSliderWidth <= 0) {
    return;
  }

  const timer = setInterval(() => {
    const next =
      (popularIndexRef.current + 1) % popularProducts.length;

    popularIndexRef.current = next;
    setPopularIndex(next);

    popularSliderRef.current?.scrollToOffset({
      offset: next * popularCardWidth,
      animated: true,
    });
  }, 3000);

  return () => clearInterval(timer);
}, [
  popularProducts.length,
  popularSliderWidth,
  popularCardWidth,
]);

useEffect(() => {
  let active = true;

  async function loadProducts() {
    try {
      setProductsLoading(true);
      setProductsError("");

      const data = await getProducts();

      if (active) {
        setProducts(data);
      }
    } catch (error) {
      console.error("Failed to load products:", error);

      if (active) {
        setProductsError(
          error instanceof Error
            ? error.message
            : "পণ্য লোড করা যায়নি।"
        );
      }
    } finally {
      if (active) {
        setProductsLoading(false);
      }
    }
  }

  loadProducts();

  return () => {
    active = false;
  };
}, []);

const [productsLoading, setProductsLoading] = useState(true);
const [productsError, setProductsError] = useState("");

const [accountModal, setAccountModal] = useState({
  visible: false,
  title: "",
  message: "",
});

const showAccountModal = (title: string, message: string) => {
  setAccountModal({
    visible: true,
    title,
    message,
  });
};

const closeAccountModal = () => {
  setAccountModal((prev) => ({
    ...prev,
    visible: false,
  }));
};

useFocusEffect(
  useCallback(() => {
    let active = true;

    const checkAdminAccess = async () => {
      try {
        const profile = await getAdminProfile();

        if (active) {
          setAdminProfile(profile);
        }
      } catch {
        if (active) {
          setAdminProfile(null);
        }
      }
    };

    checkAdminAccess();

    return () => {
      active = false;
    };
  }, [])
);

// Load Cart and Wishlist from AsyncStorage
useEffect(() => {
  async function loadSavedData() {
    try {
      const [savedCart, savedWishlist] = await Promise.all([
        AsyncStorage.getItem(CART_STORAGE_KEY),
        AsyncStorage.getItem(WISHLIST_STORAGE_KEY),
      ]);

      if (savedCart) {
        const parsedCart: unknown = JSON.parse(savedCart);

        if (
          parsedCart !== null &&
          typeof parsedCart === "object" &&
          !Array.isArray(parsedCart)
        ) {
          const validCart: Record<string, number> = {};

          for (const [id, quantity] of Object.entries(parsedCart)) {
           if (
  typeof id === "string" &&
  typeof quantity === "number" &&
  Number.isInteger(quantity) &&
  quantity > 0
) {
  validCart[id] = quantity;
}
          }

          setCart(validCart);
        }
      }

      if (savedWishlist) {
        const parsedWishlist: unknown = JSON.parse(savedWishlist);

        if (Array.isArray(parsedWishlist)) {
         const validWishlist = parsedWishlist.filter(
  (id): id is string => typeof id === "string"
);

          setWishlist([...new Set(validWishlist)]);
        }
      }
    } catch (error) {
      console.error("Failed to load saved data:", error);
    } finally {
      setIsStorageReady(true);
    }
  }

  loadSavedData();
}, []);

// Save Cart whenever it changes
useEffect(() => {
  if (!isStorageReady) return;

  AsyncStorage.setItem(CART_STORAGE_KEY, JSON.stringify(cart)).catch(
    (error) => {
      console.error("Failed to save cart:", error);
    }
  );
}, [cart, isStorageReady]);

// Save Wishlist whenever it changes
useEffect(() => {
  if (!isStorageReady) return;

  AsyncStorage.setItem(
    WISHLIST_STORAGE_KEY,
    JSON.stringify(wishlist)
  ).catch((error) => {
    console.error("Failed to save wishlist:", error);
  });
}, [wishlist, isStorageReady]);

  const cartCount = Object.values(cart).reduce(
    (total, quantity) => total + quantity,
    0
  );

  const cartProducts = products.filter(
    (product) => (cart[product.id] || 0) > 0
  );

  const cartTotal = cartProducts.reduce(
    (total, product) => total + product.price * cart[product.id],
    0
  );

  const visibleProducts = products.filter((product) => {
    const matchesSearch =
      product.name.toLowerCase().includes(search.toLowerCase()) ||
      product.bn.includes(search);

    const matchesCategory =
      activeCategory === "All" || product.category === activeCategory;

    const matchesWishlist =
      activeTab !== "Wishlist" || wishlist.includes(product.id);

    return matchesSearch && matchesCategory && matchesWishlist;
  });

  function addToCart(id: string) {
    setCart((previous) => ({
      ...previous,
      [id]: (previous[id] || 0) + 1,
    }));
  }

  function orderNow(product: Product) {
  router.push({
    pathname: "/checkout",
    params: {
      cartData: JSON.stringify({
        [product.id]: 1,
      }),
    },
  });
}

  function decreaseQuantity(id: string) {
    setCart((previous) => {
      const next = { ...previous };
      const currentQuantity = next[id] || 0;

      if (currentQuantity <= 1) {
        delete next[id];
      } else {
        next[id] = currentQuantity - 1;
      }

      return next;
    });
  }

  function toggleWishlist(id: string) {
    setWishlist((previous) =>
      previous.includes(id)
        ? previous.filter((item) => item !== id)
        : [...previous, id]
    );
  }

  function openCategory(category: string) {
    setActiveCategory(category);
    setSearch("");
    setActiveTab("Categories");
  }

  function openProduct(product: Product) {
  router.push({
    pathname: "/product/[id]",
    params: { id: product.id },
  });
}

function renderProductStatus() {
  if (productsLoading) {
    return (
      <View style={styles.statusBox}>
        <ActivityIndicator size="large" color="#087F5B" />
        <Text style={styles.statusTitle}>
          Loading products...
        </Text>
        <Text style={styles.statusBn}>
          পণ্য লোড হচ্ছে, একটু অপেক্ষা করুন...
        </Text>
      </View>
    );
  }

  if (productsError) {
    return (
      <View style={styles.statusBox}>
        <Text style={styles.statusTitle}>
          Products could not be loaded
        </Text>
        <Text style={styles.statusBn}>
          পণ্য লোড করা যায়নি। Backend ও Wi-Fi সংযোগ পরীক্ষা করুন।
        </Text>
        <Pressable
          onPress={async () => {
            try {
              setProductsLoading(true);
              setProductsError("");
              const data = await getProducts();
              setProducts(data);
            } catch (error) {
              setProductsError(
                error instanceof Error
                  ? error.message
                  : "পণ্য লোড করা যায়নি।"
              );
            } finally {
              setProductsLoading(false);
            }
          }}
          style={styles.primaryButton}
        >
          <Text style={styles.primaryButtonText}>
            Try Again | আবার চেষ্টা করুন
          </Text>
        </Pressable>
      </View>
    );
  }

  if (products.length === 0) {
    return (
      <View style={styles.statusBox}>
        <Text style={styles.statusTitle}>
          No products available
        </Text>
        <Text style={styles.statusBn}>
          বর্তমানে কোনো পণ্য পাওয়া যায়নি।
        </Text>
      </View>
    );
  }

  return null;
}

  
function renderProduct(product: Product) {
  const quantity = cart[product.id] || 0;
  const isFavorite = wishlist.includes(product.id);

  return (
    <View
  key={product.id}
  style={[
    styles.productCard,
    {
      width:
        screenWidth >= 1200
          ? "23.5%"
          : screenWidth >= 768
          ? "31.5%"
          : "48%",
    },
  ]}
>
      <Pressable onPress={() => openProduct(product)}>
        <View
  style={[
    styles.productImage,
    {
      height:
        screenWidth < 380
          ? 90
          : screenWidth < 768
          ? 110
          : screenWidth < 1200
          ? 140
          : 160,
    },
  ]}
>
  {product.image ? (
    <Image
      source={{ uri: product.image }}
      style={styles.productImageContent}
      resizeMode="contain"
    />
  ) : (
    <Text style={styles.productEmoji}>
      {product.emoji || "🛍️"}
    </Text>
  )}
</View>

        <View style={styles.productInfo}>
  <Text
    style={[
      styles.productName,
      {
        fontSize:
          screenWidth < 380
            ? 11
            : screenWidth >= 768
            ? 14
            : 12,
      },
    ]}
  >
    {product.name}
  </Text>

  <Text
    style={[
      styles.productBn,
      {
        fontSize:
          screenWidth < 380
            ? 9
            : screenWidth >= 768
            ? 12
            : 10,
      },
    ]}
  >
    {product.bn}
  </Text>

  <Text
    style={[
      styles.productPrice,
      {
        fontSize:
          screenWidth < 380
            ? 13
            : screenWidth >= 768
            ? 17
            : 15,
      },
    ]}
  >
    ৳ {product.price}
  </Text>
</View>
      </Pressable>

      <Pressable
        onPress={() => toggleWishlist(product.id)}
        style={styles.heartButton}
      >
        <Text style={styles.heartText}>
          {isFavorite ? "❤️" : "♡"}
        </Text>
      </Pressable>

    <View
  style={[
    styles.productActions,
    {
      paddingHorizontal: screenWidth < 380 ? 6 : 9,
      gap: screenWidth < 380 ? 5 : 7,
    },
  ]}
>
  <Pressable
    onPress={() => addToCart(product.id)}
    style={styles.addButton}
  >
    <Text
  style={[
    styles.addButtonText,
    {
      fontSize: screenWidth < 380 ? 9 : screenWidth >= 768 ? 13 : 11,
    },
  ]}
>
      {quantity > 0
        ? `+ Add More (${quantity})`
        : "+ Add Cart"}
    </Text>
  </Pressable>

  <Pressable
    onPress={() => orderNow(product)}
    style={styles.orderNowButton}
  >
    <Text
  style={[
    styles.orderNowButtonText,
    {
      fontSize: screenWidth < 380 ? 9 : screenWidth >= 768 ? 13 : 11,
    },
  ]}
>
      Order Now
    </Text>
  </Pressable>
</View>
    </View>
  );
}

function renderAllProducts() {
  return (
    <>
      <View style={styles.pageHeading}>
        <Text style={styles.sectionTitle}>All Products</Text>
        <Text style={styles.sectionBn}>
          সকল পণ্য এক জায়গায় | Browse All Products
        </Text>
        <Text style={styles.productCount}>
          {visibleProducts.length} টি পণ্য পাওয়া গেছে
        </Text>
      </View>

     <View
  style={[
    styles.searchBox,
    {
      width: "100%",
      maxWidth: screenWidth >= 768 ? 700 : undefined,
      alignSelf: "center",
    },
  ]}
>
        <Text style={styles.searchIcon}>🔍</Text>
        <TextInput
          value={search}
          onChangeText={setSearch}
          placeholder="Search products | পণ্য খুঁজুন..."
          placeholderTextColor="#94A3B8"
          style={styles.searchInput}
        />

        {search.length > 0 && (
          <Pressable onPress={() => setSearch("")}>
            <Text style={styles.clearText}>✕</Text>
          </Pressable>
        )}
      </View>

      {renderProductStatus() ?? (
        <>
          <View
  style={[
    styles.productGrid,
    {
      width: "100%",
      maxWidth: screenWidth >= 1200 ? 1200 : screenWidth >= 768 ? 1100 : "100%",
      alignSelf: "center",
      paddingHorizontal: screenWidth >= 768 ? 16 : 10,
      justifyContent: "space-between",
    },
  ]}
>
  {visibleProducts.map(renderProduct)}
</View>

          {visibleProducts.length === 0 && (
            <Text style={styles.emptyText}>
              কোনো পণ্য পাওয়া যায়নি।
            </Text>
          )}
        </>
      )}
    </>
  );
}

function renderHome() {
  return (
    <>
      <View
        style={{
          width: "100%",
          maxWidth:
            screenWidth >= 1200
              ? 1200
              : screenWidth >= 768
              ? 1100
              : "100%",
          alignSelf: "center",
        }}
      >
              {renderProductStatus() ?? (
        <View
          style={styles.popularSliderContainer}
         onLayout={() => setPopularSliderWidth(popularCardWidth)}
        >
    <FlatList
      ref={popularSliderRef}
  style={{ width: popularCardWidth, alignSelf: "center" }}
      data={popularProducts}
      horizontal
      pagingEnabled
      showsHorizontalScrollIndicator={false}
      keyExtractor={(item) => String(item.id)}
      getItemLayout={(_, index) => ({
        length: popularSliderWidth,
        offset: popularSliderWidth * index,
        index,
      })}
      onMomentumScrollEnd={(event) => {
        if (popularSliderWidth <= 0) return;

        const index = Math.round(
          event.nativeEvent.contentOffset.x / popularSliderWidth
        );

       popularIndexRef.current = index;
setPopularIndex(index);
      }}
      onScrollToIndexFailed={(info) => {
        popularSliderRef.current?.scrollToOffset({
          offset: info.index * popularSliderWidth,
          animated: true,
        });
      }}
      renderItem={({ item }) => (
        <Pressable
         style={[
  styles.popularSlideCard,
    {
    width: popularCardWidth,

    // maxWidth:
    //   screenWidth >= 1200
    //     ? 420
    //     : undefined,

    minHeight:
      screenWidth < 380
        ? 165
        : screenWidth < 768
        ? 180
        : 210,

    padding:
      screenWidth < 380
        ? 12
        : screenWidth < 768
        ? 15
        : 22,

    alignSelf: "center",
  },
]}
          onPress={() => openProduct(item)}
        >
          <View style={styles.popularSlideInfo}>
            <Text style={styles.popularSlideLabel}>
              ⭐ POPULAR PRODUCT
            </Text>

            <Text style={styles.popularSlideName}>
              {item.name}
            </Text>

            <Text style={styles.popularSlideBn}>
              {item.bn}
            </Text>

            <Text style={styles.popularSlidePrice}>
              ৳{item.price}
            </Text>

            <Text style={styles.popularSlideButton}>
              View Details →
            </Text>
          </View>

          <View
  style={[
    styles.popularSlideImageBox,
    {
      height:
        screenWidth < 380
          ? 110
          : screenWidth < 768
          ? 130
          : 160,

      width:
        screenWidth < 380
          ? "34%"
          : "38%",
    },
  ]}
>
            {item.image ? (
              <Image
                source={{ uri: item.image }}
                style={styles.popularSlideImage}
                resizeMode="contain"
              />
            ) : (
              <Text style={styles.popularSlideEmoji}>
                {item.emoji || "🛍️"}
              </Text>
            )}
          </View>
        </Pressable>
      )}
    />

    <View style={styles.popularDots}>
      {popularProducts.map((item, index) => (
        <View
          key={String(item.id)}
          style={[
            styles.popularDot,
            popularIndex === index && styles.popularDotActive,
          ]}
        />
      ))}
    </View>
  </View>
)}
        {/* <View style={styles.location}>
          <Text style={styles.locationIcon}>📍</Text>
          <View style={{ flex: 1 }}>
            <Text style={styles.smallText}>Deliver to | ডেলিভারি ঠিকানা</Text>
            <Text style={styles.locationName}>Your Location, Bangladesh</Text>
          </View>
          <Text style={styles.changeText}>Change</Text>
        </View> */}

        <View
  style={[
    styles.searchBox,
    {
      width: "100%",
      maxWidth: screenWidth >= 768 ? 700 : undefined,
      alignSelf: "center",
    },
  ]}
>
          <Text style={styles.searchIcon}>🔍</Text>
          <TextInput
            value={search}
            onChangeText={setSearch}
            placeholder="Search products | পণ্য খুঁজুন..."
            placeholderTextColor="#94A3B8"
            style={styles.searchInput}
          />
          {search.length > 0 && (
            <Pressable onPress={() => setSearch("")}>
              <Text style={styles.clearText}>✕</Text>
            </Pressable>
          )}
        </View>

        {/* <View style={styles.banner}>
          <View style={{ flex: 1 }}>
            <Text style={styles.bannerSmall}>WELCOME TO INDERJANI</Text>
            <Text style={styles.bannerTitle}>Everything You Need!</Text>
            <Text style={styles.bannerBn}>
              আপনার নিত্যপ্রয়োজনীয় সবকিছু এক জায়গায়
            </Text>
            <Text style={styles.bannerOffer}>Shop Smart. Save More.</Text>
          </View>
          <Text style={styles.bannerEmoji}>🛍️</Text>
        </View>

        <View style={styles.sectionHeader}>
          <View>
            <Text style={styles.sectionTitle}>Categories</Text>
            <Text style={styles.sectionBn}>সকল ক্যাটাগরি</Text>
          </View>
          <Pressable onPress={() => setActiveTab("Categories")}>
            <Text style={styles.seeAll}>See All →</Text>
          </Pressable>
        </View> */}

        <View
  style={[
    styles.categoryGrid,
    {
      justifyContent: "flex-start",
      paddingHorizontal: screenWidth >= 768 ? 16 : 9,
    },
  ]}
>
          {categories.map((item) => (
            <Pressable
              key={item.name}
              onPress={() => openCategory(item.name)}
              style={[
  styles.categoryItem,
  {
    width:
      screenWidth >= 1200
        ? "12.5%"
        : screenWidth >= 768
        ? "16.66%"
        : "25%",
  },
]}
            >
              <View
  style={[
    styles.categoryIcon,
    {
      width:
        screenWidth < 380
          ? 48
          : screenWidth < 768
          ? 58
          : screenWidth < 1200
          ? 64
          : 70,

      height:
        screenWidth < 380
          ? 48
          : screenWidth < 768
          ? 58
          : screenWidth < 1200
          ? 64
          : 70,

      borderRadius: screenWidth < 380 ? 14 : 17,
    },
  ]}
>
  <Text
    style={{
      fontSize:
        screenWidth < 380
          ? 23
          : screenWidth < 768
          ? 28
          : 32,
    }}
  >
    {item.icon}
  </Text>
</View>
            <Text
  style={[
    styles.categoryName,
    {
      fontSize:
        screenWidth < 380
          ? 9
          : screenWidth < 768
          ? 10
          : 12,
      textAlign: "center",
    },
  ]}
>
  {item.name}
</Text>

<Text
  style={[
    styles.categoryBn,
    {
      fontSize:
        screenWidth < 380
          ? 8
          : screenWidth < 768
          ? 10
          : 11,
      textAlign: "center",
    },
  ]}
>
  {item.bn}
</Text>
            </Pressable>
          ))}
        </View>

        <View style={styles.sectionHeader}>
          <View>
            <Text style={styles.sectionTitle}>Popular Products</Text>
            <Text style={styles.sectionBn}>জনপ্রিয় পণ্যসমূহ</Text>
          </View>
          <Pressable
  onPress={() => {
    setActiveTab("All Products");
    setActiveCategory("All");
    setSearch("");
  }}
>
  <Text style={styles.seeAll}>View All →</Text>
</Pressable>
        </View>

       {renderProductStatus() ?? (
  <View style={styles.productGrid}>
    {products.slice(0, 4).map(renderProduct)}
  </View>
      )}
      </View>
      </>
    );
  }

  function renderCategories() {
    return (
      <>
        <View style={styles.pageHeading}>
          <Text style={styles.sectionTitle}>All Categories</Text>
          <Text style={styles.sectionBn}>সকল ক্যাটাগরির পণ্য দেখুন</Text>
        </View>

        <View style={styles.categoryGrid}>
          <Pressable
            onPress={() => setActiveCategory("All")}
            style={[
  styles.categoryItem,
  {
    width:
      screenWidth >= 1200
        ? "12.5%"
        : screenWidth >= 768
        ? "16.66%"
        : "25%",
  },
]}
          >
            <View style={styles.categoryIcon}>
              <Text style={{ fontSize: 28 }}>🛍️</Text>
            </View>
            <Text style={styles.categoryName}>All Products</Text>
            <Text style={styles.categoryBn}>সকল পণ্য</Text>
          </Pressable>

          {categories.map((item) => (
            <Pressable
              key={item.name}
              onPress={() => setActiveCategory(item.name)}
              style={[
                styles.categoryItem,
                activeCategory === item.name && styles.selectedCategory,
              ]}
            >
              <View style={styles.categoryIcon}>
                <Text style={{ fontSize: 28 }}>{item.icon}</Text>
              </View>
              <Text style={styles.categoryName}>{item.name}</Text>
              <Text style={styles.categoryBn}>{item.bn}</Text>
            </Pressable>
          ))}
        </View>

        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>
            {activeCategory === "All" ? "All Products" : activeCategory}
          </Text>
          <Text style={styles.sectionBn}>
            {visibleProducts.length} টি পণ্য
          </Text>
        </View>

        <View style={styles.productGrid}>
          {visibleProducts.map(renderProduct)}
        </View>

        {visibleProducts.length === 0 && (
          <Text style={styles.emptyText}>এই ক্যাটাগরিতে এখনো পণ্য নেই।</Text>
        )}
      </>
    );
  }

  function renderWishlist() {
    const favoriteProducts = products.filter((product) =>
      wishlist.includes(product.id)
    );

    return (
      <>
        <View style={styles.pageHeading}>
          <Text style={styles.sectionTitle}>My Wishlist</Text>
          <Text style={styles.sectionBn}>আপনার পছন্দের পণ্য</Text>
        </View>

        {favoriteProducts.length > 0 ? (
          <View style={styles.productGrid}>
            {favoriteProducts.map(renderProduct)}
          </View>
        ) : (
          <View style={styles.emptyBox}>
            <Text style={styles.emptyEmoji}>♡</Text>
            <Text style={styles.emptyTitle}>Wishlist is Empty</Text>
            <Text style={styles.emptyText}>এখনো কোনো পণ্য পছন্দের তালিকায় যোগ করেননি।</Text>
            <Pressable
              onPress={() => setActiveTab("Home")}
              style={styles.primaryButton}
            >
              <Text style={styles.primaryButtonText}>Explore Products</Text>
            </Pressable>
          </View>
        )}
      </>
    );
  }

  function renderCart() {
    return (
      <>
        <View style={styles.pageHeading}>
          <Text style={styles.sectionTitle}>My Cart</Text>
          <Text style={styles.sectionBn}>আপনার কেনাকাটার তালিকা</Text>
        </View>

        {cartProducts.length > 0 ? (
          <>
            {cartProducts.map((product) => (
              <View key={product.id} style={styles.cartItem}>
                <Text style={styles.cartEmoji}>{product.emoji}</Text>

                <View style={{ flex: 1 }}>
                  <Text style={styles.productName}>{product.name}</Text>
                  <Text style={styles.productBn}>{product.bn}</Text>
                  <Text style={styles.productPrice}>৳ {product.price}</Text>
                </View>

                <View style={styles.quantityControl}>
                  <Pressable
                    onPress={() => decreaseQuantity(product.id)}
                    style={styles.quantityButton}
                  >
                    <Text style={styles.quantityText}>−</Text>
                  </Pressable>

                  <Text style={styles.quantityNumber}>
                    {cart[product.id]}
                  </Text>

                  <Pressable
                    onPress={() => addToCart(product.id)}
                    style={styles.quantityButton}
                  >
                    <Text style={styles.quantityText}>+</Text>
                  </Pressable>
                </View>
              </View>
            ))}

            <View style={styles.totalBox}>
              <Text style={styles.totalLabel}>Total | সর্বমোট</Text>
              <Text style={styles.totalPrice}>৳ {cartTotal}</Text>
              <Text style={styles.noteText}>
                Delivery charge checkout-এ হিসাব করা হবে।
              </Text>
              <Pressable
                onPress={() => {
  router.push({
    pathname: "/checkout",
    params: {
      cartData: JSON.stringify(cart),
    },
  });
}}
                style={styles.primaryButton}
              >
                <Text style={styles.primaryButtonText}>
                  Checkout | অর্ডার করুন
                </Text>
              </Pressable>
              <Text style={styles.noteText}>
                Checkout ও Payment পরবর্তী ধাপে যুক্ত হবে।
              </Text>
            </View>
          </>
        ) : (
          <View style={styles.emptyBox}>
            <Text style={styles.emptyEmoji}>🛒</Text>
            <Text style={styles.emptyTitle}>Your Cart is Empty</Text>
            <Text style={styles.emptyText}>আপনার কার্টে এখনো কোনো পণ্য নেই।</Text>
           <Pressable
  onPress={() => {
    router.push({
      pathname: "/checkout",
      params: {
        cartData: JSON.stringify(cart),
      },
    });
  }}
  style={styles.primaryButton}
>
              <Text style={styles.primaryButtonText}>Start Shopping</Text>
            </Pressable>
          </View>
        )}
      </>
    );
  }

  const handleLogout = async () => {
  try {
    setIsLoggingOut(true);

    const result = await authClient.signOut();

    if (result.error) {
      throw new Error(result.error.message || "Logout failed");
    }

    setLogoutModalVisible(false);
    router.replace("/");
  } catch (error) {
    console.error("Logout error:", error);
  } finally {
    setIsLoggingOut(false);
  }
};

 
function renderAccount() {
  const accountMenu = [
    {
      id: "orders",
      icon: "📦",
      title: "My Orders",
      subtitle: "আমার অর্ডার",
      action: () =>
        showAccountModal(
          "My Orders",
          "আপনার অর্ডার হিস্টোরি শীঘ্রই যুক্ত করা হবে।"
        ),
    },
    {
      id: "address",
      icon: "📍",
      title: "My Address",
      subtitle: "আমার ঠিকানা",
      action: () =>
        showAccountModal(
          "My Address",
          "আপনার ঠিকানা পরিচালনার সুবিধা শীঘ্রই আসছে।"
        ),
    },
    {
      id: "support",
      icon: "🎧",
      title: "Help & Support",
      subtitle: "সাহায্য ও যোগাযোগ",
      action: () =>
        showAccountModal(
          "Help & Support",
          "Customer Support সুবিধা শীঘ্রই যুক্ত করা হবে।"
        ),
    },
  ];

  return (
    <View style={styles.accountBox}>
      <Text style={styles.accountEmoji}>👤</Text>
      <Text style={styles.sectionTitle}>My Account</Text>
      <Text style={styles.sectionBn}>আপনার অ্যাকাউন্ট</Text>

{!isLoggedIn && (
  <View style={{ marginTop: 18, gap: 12 }}>
    <Pressable
      style={[
        styles.accountRow,
        {
          backgroundColor: "#087F5B",
          borderColor: "#087F5B",
        },
      ]}
      onPress={() => router.push("/(auth)/login" as any)}
    >
      <Text style={[styles.accountRowText, { color: "#FFFFFF" }]}>
        🔐 Login / লগইন
      </Text>
      <Text style={{ color: "#FFFFFF", fontSize: 20 }}>›</Text>
    </Pressable>

    <Pressable
      style={[
        styles.accountRow,
        {
          backgroundColor: "#FFFFFF",
          borderWidth: 1,
          borderColor: "#087F5B",
        },
      ]}
      onPress={() => router.push("/(auth)/register" as any)}
    >
      <Text style={[styles.accountRowText, { color: "#087F5B" }]}>
        📝 Create Account / Register
      </Text>
      <Text style={{ color: "#087F5B", fontSize: 20 }}>›</Text>
    </Pressable>
  </View>
)}

{isLoggedIn && (
  <View style={{ marginTop: 18, gap: 12 }}>
    {/* User Profile */}
    <View
      style={[
        styles.accountRow,
        {
          backgroundColor: "#E8F5EE",
          borderColor: "#087F5B",
          borderWidth: 1,
        },
      ]}
    >
      <View style={{ flex: 1 }}>
        <Text style={[styles.accountRowText, { color: "#087F5B" }]}>
          👤 {session?.user?.name || "My Profile"}
        </Text>

        <Text style={{ color: "#64748B", fontSize: 12, marginTop: 5 }}>
          {session?.user?.email || "User Account"}
        </Text>
      </View>
    </View>

    {/* Logout Button */}
    <Pressable
      style={[
        styles.accountRow,
        {
          backgroundColor: "#FFF1F2",
          borderColor: "#FECACA",
          borderWidth: 1,
        },
      ]}
      onPress={() => setLogoutModalVisible(true)}
      disabled={isLoggingOut}
    >
      <Text style={[styles.accountRowText, { color: "#DC2626" }]}>
        🚪 Logout / লগআউট
      </Text>

      <Text style={{ color: "#DC2626", fontSize: 20 }}>›</Text>
    </Pressable>
  </View>
)}



      {accountMenu.map((item) => (
        <Pressable
          key={item.id}
          style={styles.accountRow}
          onPress={item.action}
        >
          <View style={{ flex: 1 }}>
            <Text style={styles.accountRowText}>
              {item.icon} {item.title}
            </Text>
            <Text style={{ color: "#64748B", fontSize: 11, marginTop: 4 }}>
              {item.subtitle}
            </Text>
          </View>
          <Text style={styles.seeAll}>›</Text>
        </Pressable>
      ))}

      {adminProfile && (
        <Pressable
          style={[
            styles.accountRow,
            {
              backgroundColor: "#E8F5EE",
              borderWidth: 1,
              borderColor: "#087F5B",
              marginTop: 12,
            },
          ]}
          onPress={() => router.push("/admin" as any)}
        >
          <View>
            <Text
              style={[
                styles.accountRowText,
                { color: "#087F5B", fontSize: 15 },
              ]}
            >
              🛡️ Admin Dashboard
            </Text>
            <Text style={{ color: "#64748B", fontSize: 11, marginTop: 3 }}>
              অ্যাডমিন ড্যাশবোর্ড
            </Text>
          </View>
          <Text style={[styles.seeAll, { color: "#087F5B" }]}>›</Text>
        </Pressable>
      )}

      <Text style={styles.noteText}>
        Login, Registration ও Order History পরবর্তী ধাপে যুক্ত হবে।
      </Text>
    </View>
  );
}


const renderFooter = () => {
  const footerLinks = [
    { label: "Home", tab: "Home" as const },
    { label: "All Products", tab: "All Products" as const },
    { label: "Categories", tab: "Categories" as const },
    { label: "Wishlist", tab: "Wishlist" as const },
  ];

  const accountLinks = [
    { label: "My Account", tab: "Account" as const },
    { label: "My Cart", tab: "Cart" as const },
  ];

const openFooterTab = (
  tab: "Home" | "All Products" | "Categories" | "Wishlist" | "Cart" | "Account"
) => {
  setActiveTab(tab);
};

    // Return to the top when navigating from footer
    // Existing ScrollView content remains unchanged.
  

  const FooterLink = ({
    label,
    tab,
  }: {
    label: string;
    tab: "Home" | "All Products" | "Categories" | "Wishlist" | "Cart" | "Account";
  }) => (
    <Pressable
      onPress={() => openFooterTab(tab)}
      style={styles.footerLinkButton}
    >
      <Text style={styles.footerLink}>{label}</Text>
    </Pressable>
  );

  return (
    <View style={styles.footer}>
      <View style={styles.footerInner}>
        <View
          style={[
            styles.footerColumns,
            {
              flexDirection: screenWidth < 768 ? "column" : "row",
            },
          ]}
        >
          {/* Brand */}
          <View style={styles.footerBrandColumn}>
            
<Image
    source={require("../../../assets/images/inderjani-logo.png")}
    style={[
      styles.brandLogo,
      {
        width: isMobile
          ? 190
          : isTablet
          ? 220
          : isLaptop
          ? 240
          : 250,
        height: isMobile
          ? 105
          : isTablet
          ? 115
          : 125,
      },
    ]}
    resizeMode="contain"
    accessibilityLabel="Inderjani Online Bazar"
  />
  {/* <Text style={styles.footerBrandTitle}>
              <Text style={styles.footerBrandAccent}>Inderjani</Text>
              {" "}Online Bazar
            </Text> */}
      

            <Text style={styles.footerDescription}>
              আপনার নিত্যপ্রয়োজনীয় সবকিছু এক জায়গায়।
              {"\n"}
              Everyday essentials, all in one place.
            </Text>

            <Text style={styles.footerTagline}>
              Grow better. Shop smarter.
            </Text>
          </View>

          {/* Quick Links */}
          <View style={styles.footerColumn}>
            <Text style={styles.footerHeading}>Quick Links</Text>

            {footerLinks.map((item) => (
              <FooterLink
                key={item.tab}
                label={item.label}
                tab={item.tab}
              />
            ))}
          </View>

          {/* Customer Support */}
          <View style={styles.footerColumn}>
            <Text style={styles.footerHeading}>Customer Support</Text>

            {accountLinks.map((item) => (
              <FooterLink
                key={item.tab}
                label={item.label}
                tab={item.tab}
              />
            ))}

            <Pressable
              style={styles.footerLinkButton}
              onPress={() =>
                showAccountModal(
                  "Help & Support",
                  "Customer support information will be available soon."
                )
              }
            >
              <Text style={styles.footerLink}>Help & Support</Text>
            </Pressable>
          </View>

          {/* Contact */}
          <View style={styles.footerColumn}>
            <Text style={styles.footerHeading}>Get in Touch</Text>

            <Text style={styles.footerContactText}>
              Online Shopping
            </Text>

            <Text style={styles.footerContactText}>
              Bangladesh
            </Text>

            <Text style={styles.footerContactNote}>
              We are here to make your everyday shopping easier.
            </Text>
          </View>
        </View>

        <View style={styles.footerDivider} />

        <View
          style={[
            styles.footerBottom,
            {
              flexDirection: screenWidth < 600 ? "column" : "row",
            },
          ]}
        >
          <Text style={styles.footerCopyright}>
            © {new Date().getFullYear()} Inderjani Online Bazar.
            {" "}All rights reserved.
          </Text>

          <Text style={styles.footerCopyright}>
            ইন্দারজানী অনলাইন বাজার
          </Text>
        </View>
      </View>
    </View>
  );
};



  if (!isStorageReady) {
    return (
    <View
      style={[
        styles.screen,
        {
          justifyContent: "center",
          alignItems: "center",
        },
      ]}
    >
      <StatusBar barStyle="light-content" />

      <ActivityIndicator size="large" color="#087F5B" />

      <Text style={{ marginTop: 12, color: "#087F5B", fontWeight: "700" }}>
        Loading your shopping data...
      </Text>

      <Text style={{ marginTop: 5, color: "#64748B", fontSize: 12 }}>
        আপনার তথ্য লোড হচ্ছে...
      </Text>
    </View>
  );
  }
  return (
    <View style={styles.screen}>
<StatusBar barStyle="light-content" />

      
<View
  style={[
    styles.header,
    {
      height: isMobile
        ? 112
        : isTablet
        ? 124
        : isLaptop
        ? 132
        : 140,
      paddingTop: 0,
      paddingHorizontal: isMobile ? 10 : 24,
    },
  ]}
>
  <Image
    source={require("../../../assets/images/inderjani-logo.png")}
    style={[
      styles.brandLogo,
      {
        width: isMobile
          ? 190
          : isTablet
          ? 220
          : isLaptop
          ? 240
          : 250,
        height: isMobile
          ? 105
          : isTablet
          ? 115
          : 125,
      },
    ]}
    resizeMode="contain"
    accessibilityLabel="Inderjani Online Bazar"
  />

  <Pressable
    style={[
      styles.cartHeader,
      {
        right: isMobile ? 12 : 24,
        top: isMobile
          ? 35
          : isTablet
          ? 41
          : isLaptop
          ? 45
          : 49,
      },
    ]}
    onPress={() => setActiveTab("Cart")}
  >
    <Text style={styles.headerCartIcon}>🛒</Text>

    {cartCount > 0 && (
      <View style={styles.cartBadge}>
        <Text style={styles.cartBadgeText}>{cartCount}</Text>
      </View>
    )}
  </Pressable>
</View>


      {/* <View style={styles.topNavigation}>
  <Pressable
    onPress={() => {
      setActiveTab("Home");
      setActiveCategory("All");
      setSearch("");
    }}
    style={[
      styles.topNavItem,
      activeTab === "Home" && styles.topNavActive,
    ]}
  >
    <Text
      style={[
        styles.topNavText,
        activeTab === "Home" && styles.topNavActiveText,
      ]}
    >
      🏠 Home
    </Text>
  </Pressable>

  <Pressable
    onPress={() => {
      setActiveTab("All Products");
      setActiveCategory("All");
      setSearch("");
    }}
    style={[
      styles.topNavItem,
      activeTab === "All Products" && styles.topNavActive,
    ]}
  >
    <Text
      style={[
        styles.topNavText,
        activeTab === "All Products" && styles.topNavActiveText,
      ]}
    >
      🛍️ All Products
    </Text>
  </Pressable>

  
{isPending ? (
  <View style={styles.topNavItem}>
    <ActivityIndicator size="small" color="#087F5B" />
  </View>
) : isLoggedIn ? (
  <Pressable
    style={[
      styles.topNavItem,
      { backgroundColor: "#FEE2E2" },
    ]}
    onPress={() => setLogoutModalVisible(true)}
  >
    <Text style={[styles.topNavText, { color: "#DC2626" }]}>
      🚪 Logout
    </Text>
  </Pressable>
) : (
  <Pressable
    style={[
      styles.topNavItem,
      { backgroundColor: "#DCFCE7" },
    ]}
    onPress={() => router.push("/(auth)/login" as any)}
  >
    <Text style={[styles.topNavText, { color: "#087F5B" }]}>
      🔐 Login
    </Text>
  </Pressable>
)}

</View> */}

      <ScrollView
        style={styles.content}
        contentContainerStyle={{ paddingBottom: 25 }}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
      >
        {activeTab === "Home" && renderHome()}
        {activeTab === "All Products" && renderAllProducts()}
        {activeTab === "Categories" && (
          <>
            <View
  style={[
    styles.searchBox,
    {
      width: "100%",
      maxWidth: screenWidth >= 768 ? 700 : undefined,
      alignSelf: "center",
    },
  ]}
>
              <Text style={styles.searchIcon}>🔍</Text>
              <TextInput
                value={search}
                onChangeText={setSearch}
                placeholder="Search products | পণ্য খুঁজুন..."
                placeholderTextColor="#94A3B8"
                style={styles.searchInput}
              />
            </View>
            {renderProductStatus() ?? (
  <>
    <View style={styles.productGrid}>
      {visibleProducts.map(renderProduct)}
    </View>

    {visibleProducts.length === 0 && (
      <Text style={styles.emptyText}>
        এই ক্যাটাগরিতে এখনো পণ্য নেই।
      </Text>
    )}
  </>
)}
          </>
        )}
        {activeTab === "Wishlist" && renderWishlist()}
        {activeTab === "Cart" && renderCart()}
        {activeTab === "Account" && renderAccount()}
        {Platform.OS === "web" && renderFooter()}
      </ScrollView>

     
<View style={styles.bottomNav}>
  {(
    [
      { name: "Home", icon: "⌂", label: "Home" },
      { name: "All Products", icon: "🛍️", label: "Products" },
      { name: "Categories", icon: "▦", label: "Categories" },
      { name: "Wishlist", icon: "♡", label: "Wishlist" },
      { name: "Cart", icon: "🛒", label: "Cart" },
      { name: "Account", icon: "♙", label: "Account" },
    ] as const
  ).map((item) => (
    <Pressable
      key={item.name}
      onPress={() => {
        setActiveTab(item.name);
        if (item.name === "Home" || item.name === "All Products") {
          setActiveCategory("All");
          setSearch("");
        }
      }}
      style={styles.navItem}
    >
      <Text
        style={[
          styles.navIcon,
          activeTab === item.name && styles.activeNavIcon,
        ]}
      >
        {item.icon}
      </Text>

      <Text
        style={[
          styles.navText,
          activeTab === item.name && styles.activeNavText,
        ]}
      >
        {item.label}
      </Text>

      {item.name === "Cart" && cartCount > 0 && (
        <View style={styles.navBadge}>
          <Text style={styles.cartBadgeText}>{cartCount}</Text>
        </View>
      )}
    </Pressable>
  ))}

  {/* {isPending ? (
     <View style={styles.navItem}>
    <ActivityIndicator size="small" color="#087F5B" />
  </View>
  ) : isLoggedIn ? (
     <Pressable
    style={styles.navItem}
    onPress={() => setLogoutModalVisible(true)}
  >
    <Text style={[styles.navIcon, { color: "#DC2626" }]}>🚪</Text>
    <Text style={[styles.navText, { color: "#DC2626" }]}>
      Logout
    </Text>
  </Pressable>
  ) : (
    <Pressable
    style={styles.navItem}
    onPress={() => router.push("/(auth)/login" as any)}
  >
    <Text style={[styles.navIcon, { color: "#087F5B" }]}>🔐</Text>
    <Text style={[styles.navText, { color: "#087F5B" }]}>
      Login
    </Text>
  </Pressable>
  )} */}
</View>


          <Modal
      visible={logoutModalVisible}
      transparent
      animationType="fade"
      statusBarTranslucent
      onRequestClose={() => {
        if (!isLoggingOut) {
          setLogoutModalVisible(false);
        }
      }}
    >
      <View style={styles.logoutModalOverlay}>
        <View style={styles.logoutModalContainer}>
          <View style={styles.logoutIconCircle}>
            <Text style={styles.logoutIcon}>🚪</Text>
          </View>

          <Text style={styles.logoutModalTitle}>
            Logout Confirmation
          </Text>

          <Text style={styles.logoutModalSubtitle}>
            আপনি কি সত্যিই আপনার অ্যাকাউন্ট থেকে Logout করতে চান?
          </Text>

          <View style={styles.logoutModalActions}>
            <Pressable
              style={styles.logoutCancelButton}
              disabled={isLoggingOut}
              onPress={() => setLogoutModalVisible(false)}
            >
              <Text style={styles.logoutCancelText}>
                Cancel
              </Text>
            </Pressable>

            <Pressable
              style={styles.logoutConfirmButton}
              disabled={isLoggingOut}
              onPress={handleLogout}
            >
              {isLoggingOut ? (
                <ActivityIndicator color="#FFFFFF" />
              ) : (
                <Text style={styles.logoutConfirmText}>
                  Yes, Logout
                </Text>
              )}
            </Pressable>
          </View>
        </View>
      </View>
    </Modal>

<Modal
  visible={accountModal.visible}
  transparent
  animationType="fade"
  statusBarTranslucent
  onRequestClose={closeAccountModal}
>
  <View style={styles.accountModalOverlay}>
    <View style={styles.accountModalContainer}>
      <View style={styles.accountModalIconCircle}>
        <Text style={styles.accountModalIcon}>ℹ️</Text>
      </View>

      <Text style={styles.accountModalTitle}>
        {accountModal.title}
      </Text>

      <Text style={styles.accountModalMessage}>
        {accountModal.message}
      </Text>

      <Pressable
        style={styles.accountModalButton}
        onPress={closeAccountModal}
      >
        <Text style={styles.accountModalButtonText}>
          Got it | ঠিক আছে
        </Text>
      </Pressable>
    </View>
  </View>
</Modal>

    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: "#F8FAFC" },
  content: { flex: 1 },


header: {
  backgroundColor: "#013827",
  paddingHorizontal: 10,
  paddingTop: 25,
  paddingBottom: 0,
  height: 140,
 alignItems: "flex-start",
  justifyContent: "center",
},

brandLogo: {
  width: 250,
  height: 150,
 
},

cartHeader: {
  position: "absolute",
  right: 18,
  top: 82,
  width: 42,
  height: 42,
  borderRadius: 12,
  backgroundColor: "#FFFFFF25",
  alignItems: "center",
  justifyContent: "center",
},

  headerCartIcon: { fontSize: 22 },
  cartBadge: {
    position: "absolute",
    top: -5,
    right: -5,
    backgroundColor: "#EF4444",
    borderRadius: 15,
    minWidth: 19,
    height: 19,
    alignItems: "center",
    justifyContent: "center",
  },
  cartBadgeText: { color: "#FFFFFF", fontSize: 10, fontWeight: "900" },

  location: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#FFFFFF",
    padding: 14,
  },
  locationIcon: { fontSize: 21, marginRight: 10 },
  smallText: { fontSize: 10, color: "#64748B" },
  locationName: { fontSize: 13, fontWeight: "700", color: "#1E293B", marginTop: 3 },
  changeText: { color: "#087F5B", fontSize: 12, fontWeight: "800" },

 searchBox: {
  width: "auto",
  marginHorizontal: 16,
  marginTop: 14,
  marginBottom: 14,
  height: 48,
  borderRadius: 12,
  backgroundColor: "#FFFFFF",
  borderWidth: 1,
  borderColor: "#E2E8F0",
  flexDirection: "row",
  alignItems: "center",
  paddingHorizontal: 12,
  alignSelf: "stretch",
},
  searchIcon: { fontSize: 18 },
  searchInput: { flex: 1, paddingHorizontal: 10, color: "#1E293B" },
  clearText: { color: "#64748B", fontSize: 17, padding: 5 },

  banner: {
    marginHorizontal: 16,
    padding: 18,
    minHeight: 165,
    borderRadius: 17,
    backgroundColor: "#087F5B",
    flexDirection: "row",
    alignItems: "center",
  },
  bannerSmall: { color: "#A7F3D0", fontSize: 9, fontWeight: "900" },
  bannerTitle: { color: "#FFFFFF", fontSize: 21, fontWeight: "900", marginTop: 8 },
  bannerBn: { color: "#D1FAE5", fontSize: 11, marginTop: 6 },
  bannerOffer: { color: "#FDE68A", fontWeight: "900", marginTop: 12 },
  bannerEmoji: { fontSize: 55 },

  sectionHeader: {
    marginHorizontal: 17,
    marginTop: 23,
    marginBottom: 13,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  sectionTitle: { color: "#172B4D", fontSize: 18, fontWeight: "900" },
  sectionBn: { color: "#64748B", fontSize: 11, marginTop: 4 },
  seeAll: { color: "#087F5B", fontSize: 12, fontWeight: "800" },

  categoryGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    paddingHorizontal: 9,
  },
  categoryItem: {
    width: "25%",
    alignItems: "center",
    paddingVertical: 10,
    borderRadius: 12,
  },
  selectedCategory: { backgroundColor: "#DCFCE7" },
  categoryIcon: {
    width: 58,
    height: 58,
    borderRadius: 17,
    backgroundColor: "#E1F5EB",
    alignItems: "center",
    justifyContent: "center",
  },
  categoryName: { color: "#334155", fontSize: 10, fontWeight: "800", marginTop: 7 },
  categoryBn: { color: "#64748B", fontSize: 10, marginTop: 3 },

  productGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    paddingHorizontal: 10,
    justifyContent: "space-between",
  },
  productCard: {
    width: "48%",
    backgroundColor: "#FFFFFF",
    borderRadius: 13,
    borderWidth: 1,
    borderColor: "#E2E8F0",
    overflow: "hidden",
    marginBottom: 12,
  },
  productImage: {
    height: 105,
    backgroundColor: "#E1F5EB",
    alignItems: "center",
    justifyContent: "center",
  },
  productImageContent: {
  width: "100%",
  height: "100%",
},
  productEmoji: { fontSize: 48 },
  heartButton: {
    position: "absolute",
    top: 7,
    right: 7,
    width: 30,
    height: 30,
    backgroundColor: "#FFFFFF",
    borderRadius: 15,
    alignItems: "center",
    justifyContent: "center",
  },
  heartText: { color: "#EF4444", fontSize: 19 },
  productInfo: { padding: 10 },
  productName: { color: "#1E293B", fontSize: 12, fontWeight: "800" },
  productBn: { color: "#64748B", fontSize: 10, marginTop: 4 },
  productPrice: { color: "#087F5B", fontSize: 15, fontWeight: "900", marginTop: 8 },

  productActions: {
  paddingHorizontal: 9,
  paddingBottom: 10,
  gap: 7,
},

addButton: {
  backgroundColor: "#087F5B",
  borderRadius: 8,
  paddingVertical: 10,
  alignItems: "center",
},

addButtonText: {
  color: "#FFFFFF",
  fontSize: 11,
  fontWeight: "800",
},

orderNowButton: {
  backgroundColor: "#172B24",
  borderRadius: 8,
  paddingVertical: 10,
  alignItems: "center",
},

orderNowButtonText: {
  color: "#FFFFFF",
  fontSize: 11,
  fontWeight: "800",
},

  
  pageHeading: { margin: 18 },
  emptyBox: { alignItems: "center", padding: 28, marginTop: 30 },
  emptyEmoji: { fontSize: 55, color: "#087F5B" },
  emptyTitle: { color: "#172B4D", fontSize: 19, fontWeight: "900", marginTop: 12 },
  emptyText: { color: "#64748B", textAlign: "center", fontSize: 12, marginTop: 8 },
  primaryButton: {
    backgroundColor: "#087F5B",
    borderRadius: 10,
    padding: 13,
    alignItems: "center",
    marginTop: 18,
    alignSelf: "stretch",
  },
  primaryButtonText: { color: "#FFFFFF", fontWeight: "900", fontSize: 13 },

  cartItem: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#FFFFFF",
    borderRadius: 12,
    marginHorizontal: 15,
    marginBottom: 10,
    padding: 12,
    borderWidth: 1,
    borderColor: "#E2E8F0",
  },
  cartEmoji: { fontSize: 35, marginRight: 12 },
  quantityControl: { flexDirection: "row", alignItems: "center" },
  quantityButton: {
    width: 29,
    height: 29,
    backgroundColor: "#E1F5EB",
    borderRadius: 8,
    alignItems: "center",
    justifyContent: "center",
  },
  quantityText: { color: "#087F5B", fontSize: 19, fontWeight: "900" },
  quantityNumber: { color: "#172B4D", fontWeight: "900", marginHorizontal: 9 },
  totalBox: {
    backgroundColor: "#FFFFFF",
    margin: 15,
    padding: 17,
    borderRadius: 13,
    borderWidth: 1,
    borderColor: "#E2E8F0",
  },
  totalLabel: { color: "#64748B", fontSize: 13 },
  totalPrice: { color: "#087F5B", fontSize: 25, fontWeight: "900", marginTop: 5 },
  noteText: { color: "#64748B", fontSize: 10, marginTop: 10, textAlign: "center" },

  accountBox: { padding: 20, alignItems: "center" },
  accountEmoji: { fontSize: 55, marginBottom: 10 },
  accountRow: {
    backgroundColor: "#FFFFFF",
    borderWidth: 1,
    borderColor: "#E2E8F0",
    borderRadius: 10,
    padding: 16,
    marginTop: 10,
    width: "100%",
    flexDirection: "row",
    justifyContent: "space-between",
  },
  accountRowText: { color: "#334155", fontWeight: "700", fontSize: 13 },

  bottomNav: {
    height: 62,
    backgroundColor: "#FFFFFF",
    borderTopWidth: 1,
    borderTopColor: "#E2E8F0",
    flexDirection: "row",
    justifyContent: "space-around",
    alignItems: "center",
  },
  navItem: { flex: 1, alignItems: "center", justifyContent: "center" },
  navIcon: { fontSize: 21, color: "#64748B" },
  activeNavIcon: { color: "#087F5B" },
  navText: { fontSize: 9, color: "#64748B", marginTop: 3 },
  activeNavText: { color: "#087F5B", fontWeight: "900" },
  navBadge: {
    position: "absolute",
    top: -3,
    right: 12,
    backgroundColor: "#EF4444",
    borderRadius: 10,
    minWidth: 17,
    height: 17,
    alignItems: "center",
    justifyContent: "center",
  },
  statusBox: {
  alignItems: "center",
  justifyContent: "center",
  padding: 24,
  marginHorizontal: 16,
  marginTop: 12,
  backgroundColor: "#FFFFFF",
  borderRadius: 14,
  borderWidth: 1,
  borderColor: "#E2E8F0",
},
statusTitle: {
  color: "#172B4D",
  fontSize: 15,
  fontWeight: "800",
  marginTop: 10,
  textAlign: "center",
},
statusBn: {
  color: "#64748B",
  fontSize: 12,
  marginTop: 7,
  textAlign: "center",
},
topNavigation: {
  flexDirection: "row",
  alignItems: "center",
  backgroundColor: "#FFFFFF",
  paddingHorizontal: 15,
  paddingVertical: 10,
  borderBottomWidth: 1,
  borderBottomColor: "#E2E8F0",
  gap: 12,
},

topNavItem: {
  paddingVertical: 9,
  paddingHorizontal: 15,
  borderRadius: 9,
},

topNavActive: {
  backgroundColor: "#E1F5EB",
},

topNavText: {
  color: "#64748B",
  fontSize: 13,
  fontWeight: "700",
},

topNavActiveText: {
  color: "#087F5B",
  fontWeight: "900",
},

productCount: {
  color: "#087F5B",
  fontSize: 12,
  fontWeight: "800",
  marginTop: 8,
},

logoutModalOverlay: {
  flex: 1,
  backgroundColor: "rgba(15, 23, 42, 0.65)",
  justifyContent: "center",
  alignItems: "center",
  padding: 24,
},
logoutModalContainer: {
  width: "100%",
  maxWidth: 360,
  backgroundColor: "#FFFFFF",
  borderRadius: 24,
  padding: 24,
  alignItems: "center",
},
logoutIconCircle: {
  width: 60,
  height: 60,
  borderRadius: 30,
  backgroundColor: "#FEE2E2",
  justifyContent: "center",
  alignItems: "center",
  marginBottom: 18,
},
logoutIcon: {
  fontSize: 30,
},
logoutModalTitle: {
  fontSize: 21,
  fontWeight: "800",
  color: "#0F172A",
  textAlign: "center",
},
logoutModalSubtitle: {
  fontSize: 14,
  color: "#64748B",
  textAlign: "center",
  lineHeight: 23,
  marginTop: 12,
  marginBottom: 24,
},
logoutModalActions: {
  flexDirection: "row",
  width: "100%",
  gap: 12,
},
logoutCancelButton: {
  flex: 1,
  paddingVertical: 14,
  borderRadius: 12,
  backgroundColor: "#F1F5F9",
  alignItems: "center",
  justifyContent: "center",
},
logoutCancelText: {
  color: "#334155",
  fontSize: 14,
  fontWeight: "700",
},
logoutConfirmButton: {
  flex: 1,
  paddingVertical: 14,
  borderRadius: 12,
  backgroundColor: "#DC2626",
  alignItems: "center",
  justifyContent: "center",
},
logoutConfirmText: {
  color: "#FFFFFF",
  fontSize: 14,
  fontWeight: "700",
},

  accountModalOverlay: {
    flex: 1,
    backgroundColor: "rgba(15, 23, 42, 0.65)",
    justifyContent: "center",
    alignItems: "center",
    padding: 24,
  },

  accountModalContainer: {
    width: "100%",
    maxWidth: 360,
    backgroundColor: "#FFFFFF",
    borderRadius: 22,
    padding: 24,
    alignItems: "center",
    elevation: 10,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 5 },
    shadowOpacity: 0.2,
    shadowRadius: 12,
  },

  accountModalIconCircle: {
    width: 58,
    height: 58,
    borderRadius: 29,
    backgroundColor: "#E1F5EB",
    justifyContent: "center",
    alignItems: "center",
    marginBottom: 16,
  },

  accountModalIcon: {
    fontSize: 27,
  },

  accountModalTitle: {
    fontSize: 20,
    fontWeight: "800",
    color: "#0F172A",
    textAlign: "center",
  },

  accountModalMessage: {
    fontSize: 13,
    color: "#64748B",
    textAlign: "center",
    lineHeight: 22,
    marginTop: 12,
    marginBottom: 22,
  },

  accountModalButton: {
    width: "100%",
    paddingVertical: 13,
    borderRadius: 12,
    backgroundColor: "#087F5B",
    alignItems: "center",
  },

  accountModalButtonText: {
    color: "#FFFFFF",
    fontSize: 14,
    fontWeight: "800",
  },
popularSliderContainer: {
  width: "100%",
  maxWidth: 1200,
  alignSelf: "center",
  marginTop: 12,
  marginBottom: 18,
  paddingHorizontal: 0,
},

  popularSlideCard: {
    minHeight: 190,
    backgroundColor: "#E8F5EF",
    borderRadius: 18,
    padding: 18,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    overflow: "hidden",
  },

  popularSlideInfo: {
  flex: 1,
  minWidth: 0,
  paddingRight: 8,
  justifyContent: "center",
},

popularSlideLabel: {
  fontSize: 11,
  fontWeight: "800",
  color: "#087F5B",
  marginBottom: 8,
  flexShrink: 1,
},

popularSlideName: {
  fontSize: 19,
  fontWeight: "800",
  color: "#123B2D",
  marginBottom: 4,
  flexShrink: 1,
},

popularSlideBn: {
  fontSize: 13,
  color: "#527568",
  marginBottom: 8,
  flexShrink: 1,
},

popularSlidePrice: {
  fontSize: 20,
  fontWeight: "900",
  color: "#087F5B",
  marginBottom: 10,
  flexShrink: 1,
},

  popularSlideButton: {
    fontSize: 12,
    fontWeight: "800",
    color: "#FFFFFF",
    backgroundColor: "#087F5B",
    paddingVertical: 9,
    paddingHorizontal: 13,
    borderRadius: 8,
    alignSelf: "flex-start",
    overflow: "hidden",
  },

popularSlideImageBox: {
  width: "38%",
  maxWidth: 180,
  minWidth: 100,
  height: 150,
  alignItems: "center",
  justifyContent: "center",
},

popularSlideImage: {
  width: "100%",
  height: "100%",
},

  popularSlideEmoji: {
    fontSize: 65,
  },

  popularDots: {
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
    marginTop: 12,
    gap: 6,
  },

  popularDot: {
    width: 7,
    height: 7,
    borderRadius: 5,
    backgroundColor: "#CBD5D1",
  },

  popularDotActive: {
    width: 22,
    backgroundColor: "#087F5B",
  },

  // Premium Responsive Footer
  footer: {
    width: "100%",
    backgroundColor: "#013827",
    marginTop: 35,
    paddingVertical: 42,
    paddingHorizontal: 20,
  },

  footerInner: {
    width: "100%",
    maxWidth: 1200,
    alignSelf: "center",
  },

  footerColumns: {
    justifyContent: "space-between",
    flexWrap: "wrap",
    gap: 30,
  },

  footerBrandColumn: {
    flex: 1.5,
    minWidth: 220,
  },

  footerColumn: {
    flex: 1,
    minWidth: 150,
  },

  footerBrandTitle: {
    color: "#FFFFFF",
    fontSize: 23,
    fontWeight: "800",
    letterSpacing: 0.3,
  },

  footerBrandAccent: {
    color: "#A7F3D0",
  },

  footerBangla: {
    color: "#D1FAE5",
    fontSize: 15,
    fontWeight: "600",
    marginTop: 8,
  },

  footerDescription: {
    color: "#D1D5DB",
    fontSize: 13,
    lineHeight: 22,
    marginTop: 16,
  },

  footerTagline: {
    color: "#A7F3D0",
    fontSize: 13,
    fontWeight: "700",
    marginTop: 14,
  },

  footerHeading: {
    color: "#FFFFFF",
    fontSize: 15,
    fontWeight: "800",
    marginBottom: 16,
  },

  footerLinkButton: {
    alignSelf: "flex-start",
    paddingVertical: 6,
  },

  footerLink: {
    color: "#D1D5DB",
    fontSize: 13,
  },

  footerContactText: {
    color: "#D1D5DB",
    fontSize: 13,
    marginBottom: 10,
  },

  footerContactNote: {
    color: "#9CA3AF",
    fontSize: 12,
    lineHeight: 20,
    marginTop: 5,
  },

  footerDivider: {
    height: 1,
    backgroundColor: "rgba(255,255,255,0.16)",
    marginTop: 35,
    marginBottom: 20,
  },

  footerBottom: {
    justifyContent: "space-between",
    alignItems: "center",
    gap: 12,
  },

  footerCopyright: {
    color: "#9CA3AF",
    fontSize: 11,
    textAlign: "center",
  },

});
