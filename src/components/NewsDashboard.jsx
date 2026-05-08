import React, { useEffect, useState, useMemo } from 'react';
import axios from 'axios';
import { getCachedData, setCachedData } from '../utils/localStorage';
import { useNewsStore } from '../store/useStore';
import toast from 'react-hot-toast';
import { Search, RefreshCw, Calendar, ArrowUpRight } from 'lucide-react';

export default function NewsDashboard() {
  const { news, setNews } = useNewsStore();
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  
  const [searchTerm, setSearchTerm] = useState('');
  const [sortDesc, setSortDesc] = useState(true);

  const fetchNews = async (force = false) => {
    setLoading(true);
    setError(null);
    
    if (!force) {
      const cached = getCachedData('iss_dashboard_news');
      if (cached) {
        setNews(cached);
        setLoading(false);
        return;
      }
    }

    try {
      const apiKey = import.meta.env.VITE_NEWS_API_KEY;
      let url = `https://newsdata.io/api/1/latest?apikey=${apiKey}&language=en`;
      
      if (!apiKey || apiKey === 'undefined') {
        console.warn('VITE_NEWS_API_KEY not found, using fallback API');
        url = 'https://saurav.tech/NewsAPI/top-headlines/category/science/us.json';
      }

      const res = await axios.get(url);
      if (res.data.status === 'success' || res.data.status === 'ok') {
        const fetchedArticles = res.data.results || res.data.articles || [];
        
        const formattedArticles = fetchedArticles.map(article => ({
          title: article.title,
          description: article.description,
          urlToImage: article.image_url || article.urlToImage,
          url: article.link || article.url,
          publishedAt: article.pubDate || article.publishedAt,
          source: {
            name: article.source_id || (article.source && article.source.name) || 'Unknown'
          },
          author: article.creator ? article.creator[0] : article.author
        })).slice(0, 10); // Keep up to 10 articles

        setNews(formattedArticles);
        setCachedData('iss_dashboard_news', formattedArticles, 15);
        if (force) toast.success('News refreshed!');
      } else {
        throw new Error('NewsAPI returned error');
      }
    } catch (err) {
      console.error(err);
      setError('Failed to fetch news. Please check your API key or network.');
      if (force) toast.error('Failed to refresh news.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchNews();
  }, []);

  const filteredAndSortedNews = useMemo(() => {
    let result = news;

    if (searchTerm) {
      const lower = searchTerm.toLowerCase();
      result = result.filter(n => 
        n.title?.toLowerCase().includes(lower) || 
        n.description?.toLowerCase().includes(lower)
      );
    }

    result = [...result].sort((a, b) => {
      const dateA = new Date(a.publishedAt);
      const dateB = new Date(b.publishedAt);
      return sortDesc ? dateB - dateA : dateA - dateB;
    });

    return result.slice(0, 10);
  }, [news, searchTerm, sortDesc]);

  return (
    <div className="bg-white dark:bg-gray-800 p-6 rounded-xl shadow-sm border border-gray-100 dark:border-gray-700">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-6 gap-4 border-b border-gray-100 dark:border-gray-700 pb-4">
        <h2 className="text-xl font-bold">Latest Space News</h2>
        
        <div className="flex flex-wrap items-center gap-3 w-full md:w-auto">
          <div className="relative flex-1 md:w-64">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
            <input 
              type="text" 
              placeholder="Search news..." 
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-9 pr-4 py-2 bg-gray-50 dark:bg-gray-900 border border-gray-200 dark:border-gray-700 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>
          
          <button 
            onClick={() => setSortDesc(!sortDesc)}
            className="flex items-center gap-2 px-3 py-2 bg-gray-50 hover:bg-gray-100 dark:bg-gray-900 dark:hover:bg-gray-700 border border-gray-200 dark:border-gray-700 rounded-lg text-sm transition-colors"
            title="Sort by Date"
          >
            <Calendar className="w-4 h-4" />
            <span>Sort Date {sortDesc ? '↓' : '↑'}</span>
          </button>
          
          <button 
            onClick={() => fetchNews(true)}
            className="p-2 bg-blue-50 text-blue-600 hover:bg-blue-100 dark:bg-blue-900/30 dark:text-blue-400 dark:hover:bg-blue-900/50 rounded-lg transition-colors border border-blue-100 dark:border-blue-800"
            title="Refresh News"
          >
            <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
          </button>
        </div>
      </div>

      {error ? (
        <div className="text-center py-8">
          <p className="text-red-500 mb-2">{error}</p>
          <button onClick={() => fetchNews(true)} className="px-4 py-2 bg-red-100 text-red-600 rounded hover:bg-red-200 transition text-sm">Retry</button>
        </div>
      ) : loading && news.length === 0 ? (
        <div className="space-y-3">
          {[...Array(5)].map((_, i) => (
            <div key={i} className="animate-pulse flex items-center justify-between p-3 border-b border-gray-50 dark:border-gray-700/50">
              <div className="h-4 bg-gray-200 dark:bg-gray-700 rounded w-2/3"></div>
              <div className="h-3 bg-gray-200 dark:bg-gray-700 rounded w-16"></div>
            </div>
          ))}
        </div>
      ) : (
        <ul className="divide-y divide-gray-100 dark:divide-gray-700/50">
          {filteredAndSortedNews.length === 0 ? (
            <li className="text-center py-8 text-gray-500 text-sm">No news found.</li>
          ) : (
            filteredAndSortedNews.map((article, idx) => (
              <li key={idx} className="group py-3 hover:bg-gray-50/50 dark:hover:bg-gray-800/30 px-2 rounded transition-colors flex justify-between items-center gap-4">
                {article.urlToImage && (
                  <div className="w-16 h-16 sm:w-20 sm:h-20 shrink-0 overflow-hidden rounded-md border border-gray-100 dark:border-gray-700">
                    <img src={article.urlToImage} alt={article.title} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300" />
                  </div>
                )}
                <div className="flex-1 min-w-0">
                  <a href={article.url} target="_blank" rel="noopener noreferrer" className="block">
                    <h3 className="text-sm font-medium text-gray-900 dark:text-gray-100 truncate group-hover:text-blue-600 dark:group-hover:text-blue-400 transition-colors">
                      {article.title}
                    </h3>
                  </a>
                  <div className="flex items-center gap-2 mt-1">
                    <span className="text-[11px] font-semibold text-blue-600 dark:text-blue-400 uppercase tracking-wide">
                      {article.source?.name}
                    </span>
                  </div>
                </div>
                <div className="flex items-center gap-4 shrink-0">
                  <span className="text-xs text-gray-500 whitespace-nowrap hidden sm:inline-block">
                    {new Date(article.publishedAt).toLocaleDateString()}
                  </span>
                  <a href={article.url} target="_blank" rel="noopener noreferrer" className="text-gray-400 hover:text-blue-600 dark:hover:text-blue-400 transition-colors">
                    <ArrowUpRight className="w-4 h-4" />
                  </a>
                </div>
              </li>
            ))
          )}
        </ul>
      )}
    </div>
  );
}
