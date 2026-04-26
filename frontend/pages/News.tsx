import React from 'react';
import { useAppStore } from '../store.tsx';
import { useTranslation } from '../utils.ts';

export const News: React.FC = () => {
  const { news, language } = useAppStore();
  const t = useTranslation(language);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 w-full">
      <h1 className="text-3xl font-bold text-gray-900 dark:text-white mb-8 text-center">{t('news.title')}</h1>
      
      {news.length === 0 ? (
        <div className="text-center py-12 text-gray-500 dark:text-gray-400">
          No news articles available at the moment.
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          {news.map(article => (
            <div key={article.id} className="bg-white dark:bg-gray-800 rounded-lg shadow-sm border border-gray-200 dark:border-gray-700 overflow-hidden flex flex-col">
              {article.image && (
                <img src={article.image} alt={article.title} className="w-full h-48 object-cover" />
              )}
              <div className="p-6 flex-1 flex flex-col">
                <p className="text-xs text-gray-500 dark:text-gray-400 mb-2">{new Date(article.created_at).toLocaleDateString()}</p>
                <h2 className="text-xl font-bold text-gray-900 dark:text-white mb-3">{article.title}</h2>
                <p className="text-gray-600 dark:text-gray-300 text-sm flex-1 whitespace-pre-wrap">{article.content}</p>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
