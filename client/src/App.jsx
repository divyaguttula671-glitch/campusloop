import React from 'react';
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import RootLayout from './layouts/RootLayout';
import HomePage from './pages/HomePage';
import ExplorePage from './pages/ExplorePage';
import ResourceDetailPage from './pages/ResourceDetailPage';
import CreateEditResourcePage from './pages/CreateEditResourcePage';
import DashboardPage from './pages/DashboardPage';
import ProfilePage from './pages/ProfilePage';
import LoginPage from './pages/LoginPage';
import RegisterPage from './pages/RegisterPage';
import AdminPage from './pages/AdminPage';
import NotFoundPage from './pages/NotFoundPage';

export function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<RootLayout />}>
            <Route index element={<HomePage />} />
            <Route path="resources" element={<ExplorePage />} />
            <Route path="resources/new" element={<CreateEditResourcePage />} />
            <Route path="resources/:id" element={<ResourceDetailPage />} />
            <Route path="resources/:id/edit" element={<CreateEditResourcePage />} />
            <Route path="dashboard" element={<DashboardPage />} />
            <Route path="users/:id" element={<ProfilePage />} />
            <Route path="login" element={<LoginPage />} />
            <Route path="register" element={<RegisterPage />} />
            <Route path="admin" element={<AdminPage />} />
            <Route path="*" element={<NotFoundPage />} />
          </Route>
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}

export default App;
