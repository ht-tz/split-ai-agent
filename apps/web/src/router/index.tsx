import { createBrowserRouter, Navigate } from 'react-router-dom';
import { AppLayout } from '@/components/layout/AppLayout';
import { AuthLayout } from '@/components/layout/AuthLayout';

// 页面懒加载
import { lazy, Suspense } from 'react';

const LoginPage = lazy(() => import('@/pages/auth/LoginPage'));
const RegisterPage = lazy(() => import('@/pages/auth/RegisterPage'));
const ChatPage = lazy(() => import('@/pages/chat/ChatPage'));
const KnowledgePage = lazy(() => import('@/pages/knowledge/KnowledgePage'));
const MemoryPage = lazy(() => import('@/pages/memory/MemoryPage'));
const PromptsPage = lazy(() => import('@/pages/prompts/PromptsPage'));
const PlaygroundPage = lazy(() => import('@/pages/prompts/PlaygroundPage'));
const ReasoningPage = lazy(() => import('@/pages/reasoning/ReasoningPage'));
const LangChainPage = lazy(() => import('@/pages/langchain/LangChainPage'));
const CollaborationPage = lazy(() => import('@/pages/collaboration/CollaborationPage'));
const DocsPage = lazy(() => import('@/pages/docs/DocsPage'));
const DocDetailPage = lazy(() => import('@/pages/docs/DocDetailPage'));
const SettingsPage = lazy(() => import('@/pages/settings/SettingsPage'));
const ModelConfigPage = lazy(() => import('@/pages/settings/ModelConfigPage'));
const ProfilePage = lazy(() => import('@/pages/settings/ProfilePage'));
const UsersPage = lazy(() => import('@/pages/admin/users/UsersPage'));
const NotFoundPage = lazy(() => import('@/pages/NotFoundPage'));

function LazyPage({ children }: { children: React.ReactNode }) {
  return (
    <Suspense fallback={<div className="flex items-center justify-center h-full">加载中...</div>}>
      {children}
    </Suspense>
  );
}

export const router = createBrowserRouter([
  {
    path: '/',
    element: <AppLayout />,
    children: [
      { index: true, element: <Navigate to="/chat" replace /> },
      {
        path: 'chat',
        element: <LazyPage><ChatPage /></LazyPage>,
      },
      {
        path: 'chat/:sessionId',
        element: <LazyPage><ChatPage /></LazyPage>,
      },
      {
        path: 'knowledge',
        element: <LazyPage><KnowledgePage /></LazyPage>,
      },
      {
        path: 'memory',
        element: <LazyPage><MemoryPage /></LazyPage>,
      },
      {
        path: 'prompts',
        element: <LazyPage><PromptsPage /></LazyPage>,
      },
      {
        path: 'prompts/playground',
        element: <LazyPage><PlaygroundPage /></LazyPage>,
      },
      {
        path: 'reasoning',
        element: <LazyPage><ReasoningPage /></LazyPage>,
      },
      {
        path: 'langchain',
        element: <LazyPage><LangChainPage /></LazyPage>,
      },
      {
        path: 'collaboration',
        element: <LazyPage><CollaborationPage /></LazyPage>,
      },
      {
        path: 'docs',
        element: <LazyPage><DocsPage /></LazyPage>,
      },
      {
        path: 'docs/:slug',
        element: <LazyPage><DocDetailPage /></LazyPage>,
      },
      {
        path: 'settings',
        element: <LazyPage><SettingsPage /></LazyPage>,
      },
      {
        path: 'settings/models',
        element: <LazyPage><ModelConfigPage /></LazyPage>,
      },
      {
        path: 'settings/profile',
        element: <LazyPage><ProfilePage /></LazyPage>,
      },
      {
        path: 'admin/users',
        element: <LazyPage><UsersPage /></LazyPage>,
      },
    ],
  },
  {
    path: '/auth',
    element: <AuthLayout />,
    children: [
      {
        path: 'login',
        element: <LazyPage><LoginPage /></LazyPage>,
      },
      {
        path: 'register',
        element: <LazyPage><RegisterPage /></LazyPage>,
      },
    ],
  },
  {
    path: '*',
    element: <LazyPage><NotFoundPage /></LazyPage>,
  },
]);
