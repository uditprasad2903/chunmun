import { useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Star, CheckCircle, XCircle, Trash2, Search } from 'lucide-react';
import { useAdminReviewStore } from '@/stores/adminStore';
import { useProducts } from '@/hooks/useStoreData';
import { formatDate } from '@/lib/utils';
import { toast } from 'sonner';

export default function AdminReviews() {
  const reviews = useAdminReviewStore((s) => s.reviews);
  const approveReview = useAdminReviewStore((s) => s.approveReview);
  const rejectReview = useAdminReviewStore((s) => s.rejectReview);
  const deleteReview = useAdminReviewStore((s) => s.deleteReview);
  const products = useProducts();

  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | 'approved' | 'pending'>('all');

  const filtered = reviews.filter((r) => {
    const matchesSearch = r.comment.toLowerCase().includes(searchQuery.toLowerCase()) ||
      r.userName.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesStatus = statusFilter === 'all' ||
      (statusFilter === 'approved' && r.isApproved) ||
      (statusFilter === 'pending' && !r.isApproved);
    return matchesSearch && matchesStatus;
  });

  const stats = {
    total: reviews.length,
    approved: reviews.filter((r) => r.isApproved).length,
    pending: reviews.filter((r) => !r.isApproved).length,
    avgRating: reviews.length > 0 ? (reviews.reduce((s, r) => s + r.rating, 0) / reviews.length).toFixed(1) : '0',
  };

  const handleApprove = (id: string) => { approveReview(id); toast.success('Review approved!'); };
  const handleReject = (id: string) => { rejectReview(id); toast.success('Review rejected!'); };
  const handleDelete = (id: string) => {
    if (confirm('Are you sure you want to delete this review?')) {
      deleteReview(id);
      toast.success('Review deleted!');
    }
  };

  return (
    <div className="space-y-6 max-w-6xl">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Reviews</h1>
        <p className="text-sm text-gray-500">Manage customer product reviews</p>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          { label: 'Total Reviews', value: stats.total, color: 'bg-blue-500' },
          { label: 'Approved', value: stats.approved, color: 'bg-green-500' },
          { label: 'Pending', value: stats.pending, color: 'bg-yellow-500' },
          { label: 'Avg Rating', value: stats.avgRating, color: 'bg-pink-500' },
        ].map((stat) => (
          <div key={stat.label} className="bg-white rounded-2xl border border-gray-100 p-5">
            <div className={`w-10 h-10 ${stat.color} rounded-xl flex items-center justify-center mb-3`}>
              <Star size={18} className="text-white" />
            </div>
            <p className="text-2xl font-bold text-gray-900">{stat.value}</p>
            <p className="text-sm text-gray-500">{stat.label}</p>
          </div>
        ))}
      </div>

      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={16} />
          <input
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search reviews..."
            className="w-full pl-10 pr-4 py-2.5 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-pink-500"
          />
        </div>
        <div className="flex gap-2">
          {(['all', 'approved', 'pending'] as const).map((s) => (
            <button
              key={s}
              onClick={() => setStatusFilter(s)}
              className={`px-4 py-2.5 rounded-xl text-sm font-medium transition-colors ${statusFilter === s ? 'bg-pink-500 text-white' : 'bg-white border border-gray-200 text-gray-600 hover:bg-gray-50'}`}
            >
              {s.charAt(0).toUpperCase() + s.slice(1)}
            </button>
          ))}
        </div>
      </div>

      <div className="space-y-4">
        {filtered.map((review, i) => {
          const product = products.find((p) => p.id === review.productId);
          return (
            <motion.div
              key={review.id}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.03 }}
              className="bg-white rounded-2xl border border-gray-100 p-5"
            >
              <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
                <div className="flex gap-3">
                  <img src={review.userAvatar} alt={review.userName} className="w-10 h-10 rounded-full object-cover flex-shrink-0" />
                  <div>
                    <div className="flex items-center gap-2">
                      <p className="font-semibold text-gray-900 text-sm">{review.userName}</p>
                      <span className={`text-[10px] px-2 py-0.5 rounded-full font-medium ${review.isApproved ? 'bg-green-100 text-green-700' : 'bg-yellow-100 text-yellow-700'}`}>
                        {review.isApproved ? 'Approved' : 'Pending'}
                      </span>
                    </div>
                    <div className="flex items-center gap-1 mt-1">
                      {Array.from({ length: 5 }).map((_, j) => (
                        <Star key={j} size={12} className={j < review.rating ? 'text-yellow-400 fill-yellow-400' : 'text-gray-200'} />
                      ))}
                      <span className="text-xs text-gray-500 ml-1">{formatDate(review.createdAt)}</span>
                    </div>
                    <p className="text-sm text-gray-600 mt-2">{review.comment}</p>
                    {product && (
                      <Link to={`/product/${product.slug}`} target="_blank" className="inline-flex items-center gap-1.5 mt-2 text-xs text-pink-600 hover:text-pink-700 font-medium">
                        <img src={product.images[0].url} alt="" className="w-5 h-5 rounded object-cover" />
                        {product.name}
                      </Link>
                    )}
                  </div>
                </div>
                <div className="flex sm:flex-col gap-2">
                  {!review.isApproved && (
                    <button onClick={() => handleApprove(review.id)} className="flex items-center gap-1.5 px-3 py-1.5 bg-green-50 text-green-600 text-xs font-medium rounded-lg hover:bg-green-100">
                      <CheckCircle size={12} /> Approve
                    </button>
                  )}
                  {review.isApproved && (
                    <button onClick={() => handleReject(review.id)} className="flex items-center gap-1.5 px-3 py-1.5 bg-yellow-50 text-yellow-600 text-xs font-medium rounded-lg hover:bg-yellow-100">
                      <XCircle size={12} /> Reject
                    </button>
                  )}
                  <button onClick={() => handleDelete(review.id)} className="flex items-center gap-1.5 px-3 py-1.5 bg-red-50 text-red-600 text-xs font-medium rounded-lg hover:bg-red-100">
                    <Trash2 size={12} /> Delete
                  </button>
                </div>
              </div>
            </motion.div>
          );
        })}
        {filtered.length === 0 && (
          <div className="text-center py-12 bg-white rounded-2xl border border-gray-100">
            <Star size={32} className="mx-auto text-gray-300 mb-2" />
            <p className="text-gray-500">No reviews found</p>
          </div>
        )}
      </div>
    </div>
  );
}
