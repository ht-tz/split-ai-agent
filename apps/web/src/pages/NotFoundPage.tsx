import { Link } from 'react-router-dom';

export default function NotFoundPage() {
  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50 dark:bg-gray-900">
      <div className="text-center">
        <h1 className="text-6xl font-bold text-gray-900 dark:text-white">404</h1>
        <p className="mt-4 text-xl text-gray-600 dark:text-gray-400">
          页面不存在
        </p>
        <p className="mt-2 text-gray-500 dark:text-gray-500">
          抱歉，您访问的页面不存在或已被移除
        </p>
        <Link
          to="/"
          className="mt-6 inline-block px-6 py-3 bg-primary text-white rounded-lg hover:bg-primary/90"
        >
          返回首页
        </Link>
      </div>
    </div>
  );
}
