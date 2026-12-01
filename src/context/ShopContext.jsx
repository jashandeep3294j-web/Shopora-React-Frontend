import { createContext, useContext, useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import cartApi from "../api/cartApi";
import wishlistApi from "../api/wishlistApi";

const ShopContext = createContext(null);
const read = (key, fallback) => {
  try {
    return JSON.parse(localStorage.getItem(key)) ?? fallback;
  } catch {
    return fallback;
  }
};

const getProductId = (product) => product._id || product.id;

export function ShopProvider({ children }) {
  const [cart, setCart] = useState(() => read("shopora-cart", []));
  const [wishlist, setWishlist] = useState([]);
  const [orders, setOrders] = useState(() => read("shopora-orders", []));
  const [user, setUser] = useState(() => read("shopora-user", null));
  const navigate = useNavigate();

  useEffect(() => {
    const fetchCart = async () => {
      const token = localStorage.getItem("token");

      if (!user || !token) {
        setCart([]);
        return;
      }

      try {
        const response = await cartApi.get("/get-my-cart");

        const cartItems = (response.data.cart?.items || []).map((item) => {
          const product =
            typeof item.productId === "object" ? item.productId : {};

          return {
            ...product,
            _id: product._id,
            id: product._id,
            qty: item.quantity,
          };
        });

        setCart(cartItems);
      } catch (error) {
        console.error(
          "Fetch cart failed:",
          error.response?.data?.message || error.message,
        );
      }
    };

    fetchCart();
  }, [user]);

  useEffect(
    () => localStorage.setItem("shopora-cart", JSON.stringify(cart)),
    [cart],
  );
  useEffect(() => {
    const fetchWishlist = async () => {
      const token =
        localStorage.getItem("token") || sessionStorage.getItem("token");

      if (!user || !token) {
        setWishlist([]);
        return;
      }

      try {
        const response = await wishlistApi.get("/my-wishlist");

        const wishlistItems = (response.data.data || [])
          .filter((item) => item.productId)
          .map((item) => ({
            ...item.productId,
            id: item.productId._id,
          }));

        setWishlist(wishlistItems);
      } catch (error) {
        console.error(
          "Fetch wishlist failed:",
          error.response?.data?.message || error.message,
        );
      }
    };

    fetchWishlist();
  }, [user]);
  useEffect(
    () => localStorage.setItem("shopora-orders", JSON.stringify(orders)),
    [orders],
  );
  useEffect(
    () =>
      user
        ? localStorage.setItem("shopora-user", JSON.stringify(user))
        : localStorage.removeItem("shopora-user"),
    [user],
  );

  // cart

  const addToCart = async (product, qty = 1) => {
    const token =
      localStorage.getItem("token") || sessionStorage.getItem("token");

    // User login nahi hai toh login page par bhejo
    if (!token) {
      navigate("/login");
      return;
    }

    try {
      const addResponse = await cartApi.post("/add-to-cart", {
        productId: product._id || product.id,
        quantity: qty,
      });

      console.log("ADD TO CART RESPONSE", addResponse.data);

      const cartResponse = await cartApi.get("/get-my-cart");

      const cartItems = (cartResponse.data.cart?.items || []).map((item) => {
        const product =
          typeof item.productId === "object" ? item.productId : {};

        return {
          ...product,
          _id: product._id,
          id: product._id,
          qty: item.quantity,
        };
      });

      setCart(cartItems);
    } catch (error) {
      console.error(
        "Add to cart failed:",
        error.response?.data?.message || error.message,
      );

      throw error;
    }
  };

  const updateQty = async (id, qty) => {
    try {
      // Quantity 0 ya usse kam ho toh product remove karo
      if (qty < 1) {
        await cartApi.delete(`/remove-cart/${id}`);

        setCart((old) => old.filter((item) => getProductId(item) !== id));
        return;
      }

      // Backend mein quantity update karo
      await cartApi.patch(`/update-cart/${id}`, {
        quantity: qty,
      });

      // Updated cart fetch karo
      const response = await cartApi.get("/get-my-cart");

      const cartItems = (response.data.cart?.items || []).map((item) => {
        const product =
          typeof item.productId === "object" ? item.productId : {};

        return {
          ...product,
          _id: product._id,
          id: product._id,
          qty: item.quantity,
        };
      });

      setCart(cartItems);
    } catch (error) {
      console.error(
        "Update quantity failed:",
        error.response?.data?.message || error.message,
      );
    }
  };

  const removeFromCart = async (id) => {
    try {
      await cartApi.delete(`/remove-cart/${id}`);
      setCart((old) => old.filter((item) => getProductId(item) !== id));
    } catch (error) {
      console.error(
        "Remove from cart failed:",
        error.response?.data?.message || error.message,
      );
    }
  };

  const clearCart = async () => {
    try {
      await cartApi.delete("/clear-cart");
      setCart([]);
    } catch (error) {
      console.error(
        "Clear cart failed:",
        error.response?.data?.message || error.message,
      );
    }
  };

  const toggleWishlist = async (product) => {
    const token =
      localStorage.getItem("token") || sessionStorage.getItem("token");

    if (!token) {
      navigate("/login");
      return;
    }

    const productId = getProductId(product);

    const alreadyExists = wishlist.some(
      (item) => String(getProductId(item)) === String(productId),
    );

    try {
      if (alreadyExists) {
        await wishlistApi.delete(`/remove-from-wishlist/${productId}`);

        setWishlist((old) =>
          old.filter(
            (item) => String(getProductId(item)) !== String(productId),
          ),
        );
      } else {
        await wishlistApi.post(`/add-to-wishlist/${productId}`);

        setWishlist((old) => [
          ...old,
          { ...product, _id: productId, id: productId },
        ]);
      }
    } catch (error) {
      console.error(
        "Wishlist update failed:",
        error.response?.data?.message || error.message,
      );
    }
  };

  const logout = () => {
    localStorage.removeItem("token");
    sessionStorage.removeItem("token");

    setUser(null);
    setCart([]);
    setWishlist([]);
    setOrders([]);

    localStorage.removeItem("shopora-cart");
    localStorage.removeItem("shopora-wishlist");
    localStorage.removeItem("shopora-orders");
    localStorage.removeItem("shopora-user");

    navigate("/login");
  };

  const value = useMemo(
    () => ({
      cart,
      wishlist,
      orders,
      setOrders,
      setCart,
      user,
      setUser,
      logout,
      addToCart,
      updateQty,
      removeFromCart,
      clearCart,
      toggleWishlist,
      cartCount: cart.reduce((n, i) => n + i.qty, 0),
      subtotal: cart.reduce((n, i) => n + i.price * i.qty, 0),
    }),
    [cart, wishlist, orders, user],
  );
  return <ShopContext.Provider value={value}>{children}</ShopContext.Provider>;
}
export const useShop = () => useContext(ShopContext);
