import React from 'react';
import { PieChart, Pie, Cell, ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip, Legend, LineChart, Line } from 'recharts';
import { FeedbackItem, DatasetStats } from '../types';
import { Activity, ThumbsUp, ThumbsDown, MessageSquare } from 'lucide-react';
import KeywordCloud from './KeywordCloud';

interface DashboardProps {
  data: FeedbackItem[];
}

const Dashboard: React.FC<DashboardProps> = ({ data }) => {
  // Calculate Stats
const { stats, sentimentTrendData, topTopicsData, keywordData } = React.useMemo(() => {
    const s: DatasetStats = {
      total: data.length,
      positive: data.filter(i => i.sentiment === 'Positive').length,
      neutral: data.filter(i => i.sentiment === 'Neutral').length,
      negative: data.filter(i => i.sentiment === 'Negative').length,
      topTopics: [] as { topic: string; count: number }[]
    };

    const topicMap: Record<string, { topic: string; Positive: number; Negative: number; Neutral: number; total: number }> = {};
    data.forEach(item => {
      item.topics.forEach(t => {
        if (!topicMap[t]) {
          topicMap[t] = { topic: t, Positive: 0, Negative: 0, Neutral: 0, total: 0 };
        }
        topicMap[t][item.sentiment]++;
        topicMap[t].total++;
      });
    });

    const topTopicsData = Object.values(topicMap)
      .sort((a, b) => b.total - a.total)
      .slice(0, 5);

    s.topTopics = topTopicsData.map(t => ({ topic: t.topic, count: t.total }));

    const trendData: Record<string, { date: string; Positive: number; Negative: number; Neutral: number }> = {};
    data.forEach(item => {
      const date = new Date(item.date).toLocaleDateString();
      if (!trendData[date]) {
        trendData[date] = { date, Positive: 0, Negative: 0, Neutral: 0 };
      }
      trendData[date][item.sentiment]++;
    });

    const sentimentTrendData = Object.values(trendData).sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());

    const keywordMap: Record<string, number> = {};
    data.forEach(item => {
      item.keywords.forEach(k => {
        keywordMap[k] = (keywordMap[k] || 0) + 1;
      });
    });

    const keywordData = Object.entries(keywordMap)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 50)
      .map(([text, value]) => ({ text, value }));

    return { stats: s, sentimentTrendData, topTopicsData, keywordData };
  }, [data]);

  const sentimentData = [
    { name: 'Positive', value: stats.positive, color: '#4ade80' },
    { name: 'Neutral', value: stats.neutral, color: '#94a3b8' },
    { name: 'Negative', value: stats.negative, color: '#f87171' },
  ];

  if (data.length === 0) {
    return (
      <div className="h-full flex flex-col items-center justify-center text-slate-500">
        <Activity className="w-16 h-16 mb-4 opacity-20" />
        <p>No data available. Upload a CSV to see the Pulse.</p>
      </div>
    );
  }

  return (
    <div className="space-y-6 animate-in fade-in duration-500">
      {/* Header Stats */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <div className="bg-slate-800 border border-slate-700 p-6 rounded-xl">
          <div className="flex items-center gap-3 text-slate-400 mb-2">
            <MessageSquare className="w-5 h-5" />
            <span className="text-sm font-medium">Total Feedback</span>
          </div>
          <p className="text-3xl font-bold text-white">{stats.total}</p>
        </div>
        <div className="bg-slate-800 border border-slate-700 p-6 rounded-xl">
          <div className="flex items-center gap-3 text-green-400 mb-2">
            <ThumbsUp className="w-5 h-5" />
            <span className="text-sm font-medium">Positive</span>
          </div>
          <p className="text-3xl font-bold text-white">{stats.positive}</p>
          <p className="text-xs text-slate-500 mt-1">{((stats.positive / stats.total) * 100).toFixed(1)}%</p>
        </div>
        <div className="bg-slate-800 border border-slate-700 p-6 rounded-xl">
          <div className="flex items-center gap-3 text-red-400 mb-2">
            <ThumbsDown className="w-5 h-5" />
            <span className="text-sm font-medium">Negative</span>
          </div>
          <p className="text-3xl font-bold text-white">{stats.negative}</p>
          <p className="text-xs text-slate-500 mt-1">{((stats.negative / stats.total) * 100).toFixed(1)}%</p>
        </div>
        <div className="bg-slate-800 border border-slate-700 p-6 rounded-xl">
          <div className="flex items-center gap-3 text-scout-400 mb-2">
            <Activity className="w-5 h-5" />
            <span className="text-sm font-medium">NPS (Est.)</span>
          </div>
          <p className="text-3xl font-bold text-white">
            {Math.round(((stats.positive - stats.negative) / stats.total) * 100)}
          </p>
        </div>
      </div>

      {/* Charts Section */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        
        {/* Sentiment Distribution */}
        <div className="bg-slate-800 border border-slate-700 p-6 rounded-xl">
          <h3 className="text-lg font-semibold text-white mb-6">Sentiment Distribution</h3>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={sentimentData}
                  cx="50%"
                  cy="50%"
                  innerRadius={60}
                  outerRadius={80}
                  paddingAngle={5}
                  dataKey="value"
                >
                  {sentimentData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip 
                    contentStyle={{ backgroundColor: '#1e293b', borderColor: '#334155', color: '#f8fafc' }} 
                    itemStyle={{ color: '#f8fafc' }}
                />
              </PieChart>
            </ResponsiveContainer>
          </div>
          <div className="flex justify-center gap-6 mt-4">
            {sentimentData.map((item) => (
              <div key={item.name} className="flex items-center gap-2">
                <div className="w-3 h-3 rounded-full" style={{ backgroundColor: item.color }} />
                <span className="text-sm text-slate-300">{item.name}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Top Topics */}
        <div className="bg-slate-800 border border-slate-700 p-6 rounded-xl">
          <h3 className="text-lg font-semibold text-white mb-6">Trending Topics by Sentiment</h3>
          <div className="h-64">
             <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={topTopicsData}
                layout="vertical"
                margin={{ top: 5, right: 30, left: 40, bottom: 5 }}
              >
                <XAxis type="number" hide />
                <YAxis type="category" dataKey="topic" width={100} tick={{ fill: '#94a3b8', fontSize: 12 }} />
                <Tooltip 
                    cursor={{fill: '#334155', opacity: 0.4}}
                    contentStyle={{ backgroundColor: '#1e293b', borderColor: '#334155', color: '#f8fafc' }} 
                />
                <Legend />
                <Bar dataKey="Positive" stackId="a" fill="#4ade80" />
                <Bar dataKey="Neutral" stackId="a" fill="#94a3b8" />
                <Bar dataKey="Negative" stackId="a" fill="#f87171" />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Sentiment Trend Chart */}
      <div className="bg-slate-800 border border-slate-700 p-6 rounded-xl">
        <h3 className="text-lg font-semibold text-white mb-6">Sentiment Over Time</h3>
        <div className="h-72">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={sentimentTrendData} margin={{ top: 5, right: 30, left: 20, bottom: 5 }}>
              <XAxis dataKey="date" tick={{ fill: '#94a3b8', fontSize: 12 }} />
              <YAxis tick={{ fill: '#94a3b8', fontSize: 12 }} />
              <Tooltip
                contentStyle={{ backgroundColor: '#1e293b', borderColor: '#334155', color: '#f8fafc' }}
                itemStyle={{ color: '#f8fafc' }}
              />
              <Legend />
              <Line type="monotone" dataKey="Positive" stroke="#4ade80" />
              <Line type="monotone" dataKey="Neutral" stroke="#94a3b8" />
              <Line type="monotone" dataKey="Negative" stroke="#f87171" />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Keyword Cloud */}
      <div className="bg-slate-800 border border-slate-700 p-6 rounded-xl">
        <h3 className="text-lg font-semibold text-white mb-6">Keyword Cloud</h3>
        <KeywordCloud keywords={keywordData} />
      </div>

      {/* Recent Feed */}
      <div className="bg-slate-800 border border-slate-700 rounded-xl overflow-hidden">
        <div className="p-6 border-b border-slate-700">
            <h3 className="text-lg font-semibold text-white">Deep Dive</h3>
        </div>
        <div className="divide-y divide-slate-700 max-h-[400px] overflow-y-auto">
            {data.map((item) => (
                <div key={item.id} className="p-4 hover:bg-slate-750 transition-colors">
                    <div className="flex items-start justify-between mb-2">
                        <div className="flex items-center gap-2">
                            <span className={`
                                px-2 py-1 rounded text-xs font-medium
                                ${item.sentiment === 'Positive' ? 'bg-green-500/20 text-green-400' : 
                                  item.sentiment === 'Negative' ? 'bg-red-500/20 text-red-400' : 
                                  'bg-slate-500/20 text-slate-400'}
                            `}>
                                {item.sentiment}
                            </span>
                            {item.topics.map(t => (
                                <span key={t} className="text-xs text-slate-500 border border-slate-700 px-2 py-0.5 rounded-full">
                                    {t}
                                </span>
                            ))}
                        </div>
                        <span className="text-xs text-slate-500">{item.date}</span>
                    </div>
                    <p className="text-slate-300 text-sm leading-relaxed">{item.originalText}</p>
                </div>
            ))}
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
