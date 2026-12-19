import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { Layout } from '@/src/components/Layout';
import { CatalogProvider } from '@/src/context/AdminDemoContext';
import { AuthProvider } from '@/src/context/AuthContext';
import { CartProvider } from '@/src/context/CartContext';
import { WishlistProvider } from '@/src/context/WishlistContext';
import { AboutPage } from '@/src/pages/AboutPage';
import {
  ForgotPasswordPage,
  LoginPage,
  MyAccountPage,
  RegisterPage,
  ResetPasswordPage,
} from '@/src/pages/AccountPages';
import { AdminPage } from '@/src/pages/AdminPage';
import { AuthCallbackPage } from '@/src/pages/AuthCallbackPage';
import { CartPage } from '@/src/pages/CartPage';
import { CheckoutPage } from '@/src/pages/CheckoutPage';
import { ContactPage } from '@/src/pages/ContactPage';
import { HomePage } from '@/src/pages/HomePage';
import {
  CancellationPolicyPage,
  FaqPage,
  PrivacyPolicyPage,
  ReturnPolicyPage,
  ShippingPolicyPage,
  SizeGuidePage,
  TermsPolicyPage,
} from '@/src/pages/InfoPages';
import { OrderConfirmationPage } from '@/src/pages/OrderConfirmationPage';
import { ProductDetailPage } from '@/src/pages/ProductDetailPage';
import {
  BestSellersPage,
  CategoryPage,
  NewArrivalsPage,
  ShopAllPage,
} from '@/src/pages/ShopPages';
import { WishlistPage } from '@/src/pages/WishlistPage';

export default function App() {
  return (
    <AuthProvider>
      <CatalogProvider>
        <WishlistProvider>
          <CartProvider>
            <BrowserRouter>
              <Routes>
                {/* Admin Route (Protected by admin_roles gate inside AdminPage) */}
                <Route path="/admin" element={<AdminPage />} />

                {/* Storefront Routes */}
                <Route
                  path="/"
                  element={
                    <Layout>
                      <HomePage />
                    </Layout>
                  }
                />
                <Route
                  path="/shop"
                  element={
                    <Layout>
                      <ShopAllPage />
                    </Layout>
                  }
                />
                <Route
                  path="/new-arrivals"
                  element={
                    <Layout>
                      <NewArrivalsPage />
                    </Layout>
                  }
                />
                <Route
                  path="/best-sellers"
                  element={
                    <Layout>
                      <BestSellersPage />
                    </Layout>
                  }
                />
                <Route
                  path="/category/kurtis"
                  element={
                    <Layout>
                      <CategoryPage category="kurtis" />
                    </Layout>
                  }
                />
                <Route
                  path="/category/dresses"
                  element={
                    <Layout>
                      <CategoryPage category="dresses" />
                    </Layout>
                  }
                />
                <Route
                  path="/category/tops"
                  element={
                    <Layout>
                      <CategoryPage category="tops" />
                    </Layout>
                  }
                />
                <Route
                  path="/category/bottoms"
                  element={
                    <Layout>
                      <CategoryPage category="bottoms" />
                    </Layout>
                  }
                />
                <Route
                  path="/category/co-ord-sets"
                  element={
                    <Layout>
                      <CategoryPage category="co-ord-sets" />
                    </Layout>
                  }
                />
                <Route
                  path="/category/accessories"
                  element={
                    <Layout>
                      <CategoryPage category="accessories" />
                    </Layout>
                  }
                />
                <Route
                  path="/product/:slug"
                  element={
                    <Layout>
                      <ProductDetailPage />
                    </Layout>
                  }
                />
                <Route
                  path="/cart"
                  element={
                    <Layout>
                      <CartPage />
                    </Layout>
                  }
                />
                <Route
                  path="/checkout"
                  element={
                    <Layout>
                      <CheckoutPage />
                    </Layout>
                  }
                />
                <Route
                  path="/order-confirmation/:orderNumber"
                  element={
                    <Layout>
                      <OrderConfirmationPage />
                    </Layout>
                  }
                />
                <Route
                  path="/wishlist"
                  element={
                    <Layout>
                      <WishlistPage />
                    </Layout>
                  }
                />
                <Route
                  path="/about"
                  element={
                    <Layout>
                      <AboutPage />
                    </Layout>
                  }
                />
                <Route
                  path="/contact-us"
                  element={
                    <Layout>
                      <ContactPage />
                    </Layout>
                  }
                />
                <Route
                  path="/contact"
                  element={<Navigate to="/contact-us" replace />}
                />
                <Route
                  path="/faq"
                  element={
                    <Layout>
                      <FaqPage />
                    </Layout>
                  }
                />
                <Route
                  path="/size-guide"
                  element={
                    <Layout>
                      <SizeGuidePage />
                    </Layout>
                  }
                />
                <Route
                  path="/shipping-policy"
                  element={
                    <Layout>
                      <ShippingPolicyPage />
                    </Layout>
                  }
                />
                <Route
                  path="/returns-and-refund-policy"
                  element={
                    <Layout>
                      <ReturnPolicyPage />
                    </Layout>
                  }
                />
                <Route
                  path="/return-policy"
                  element={<Navigate to="/returns-and-refund-policy" replace />}
                />
                <Route
                  path="/cancellation-policy"
                  element={
                    <Layout>
                      <CancellationPolicyPage />
                    </Layout>
                  }
                />
                <Route
                  path="/privacy-policy"
                  element={
                    <Layout>
                      <PrivacyPolicyPage />
                    </Layout>
                  }
                />
                <Route
                  path="/terms-and-conditions"
                  element={
                    <Layout>
                      <TermsPolicyPage />
                    </Layout>
                  }
                />
                <Route
                  path="/terms"
                  element={<Navigate to="/terms-and-conditions" replace />}
                />
                <Route
                  path="/login"
                  element={
                    <Layout>
                      <LoginPage />
                    </Layout>
                  }
                />
                <Route
                  path="/register"
                  element={
                    <Layout>
                      <RegisterPage />
                    </Layout>
                  }
                />
                <Route
                  path="/forgot-password"
                  element={
                    <Layout>
                      <ForgotPasswordPage />
                    </Layout>
                  }
                />
                <Route
                  path="/reset-password"
                  element={
                    <Layout>
                      <ResetPasswordPage />
                    </Layout>
                  }
                />
                <Route
                  path="/auth/callback"
                  element={
                    <Layout>
                      <AuthCallbackPage />
                    </Layout>
                  }
                />
                <Route
                  path="/account"
                  element={
                    <Layout>
                      <MyAccountPage />
                    </Layout>
                  }
                />
                <Route path="*" element={<Navigate to="/" replace />} />
              </Routes>
            </BrowserRouter>
          </CartProvider>
        </WishlistProvider>
      </CatalogProvider>
    </AuthProvider>
  );
}
