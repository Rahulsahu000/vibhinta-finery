import { useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
import { useCart } from '../../context/CartContext';
import { useWishlist } from '../../context/WishlistContext';

export default function AuthCartBridge() {
  const { user } = useAuth();
  const { setAuthUser: setCartAuthUser } = useCart();
  const { setAuthUser: setWishlistAuthUser } = useWishlist();

  useEffect(() => {
    setCartAuthUser(user ?? null);
    setWishlistAuthUser(user ?? null);
  }, [user, setCartAuthUser, setWishlistAuthUser]);

  return null;
}
