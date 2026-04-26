import React, { useState } from 'react';
import { useAppStore } from '../store.tsx';
import { formatMoney, calculateShippingCost, useTranslation } from '../utils.ts';
import { Package, Truck, CheckCircle, Clock, AlertCircle, Star, Coins, MessageSquare, Send, Moon, Sun, Globe, Award } from 'lucide-react';

const OrderProgressBar: React.FC<{ status: string, t: any }> = ({ status, t }) => {
  const steps = ['requested', 'purchased', 'in_warehouse', 'shipped', 'received'];
  
  if (status === 'returned') {
    return (
      <div className="w-full bg-red-100 dark:bg-red-900/30 text-red-600 dark:text-red-400 p-3 rounded-md text-center font-medium text-sm border border-red-200 dark:border-red-800">
        {t('status.returned')}
      </div>
    );
  }

  const currentIndex = steps.indexOf(status);

  return (
    <div className="w-full py-4 px-2">
      <div className="flex items-center justify-between relative">
        <div className="absolute left-0 top-1/2 transform -translate-y-1/2 w-full h-1 bg-gray-200 dark:bg-gray-700 z-0"></div>
        <div 
          className="absolute left-0 top-1/2 transform -translate-y-1/2 h-1 bg-black dark:bg-white z-0 transition-all duration-500"
          style={{ width: `${(Math.max(0, currentIndex) / (steps.length - 1)) * 100}%` }}
        ></div>
        
        {steps.map((step, index) => {
          const isCompleted = index <= currentIndex;
          const isCurrent = index === currentIndex;
          const displayStep = step === 'in_warehouse' ? t('status.warehouse') : t(`status.${step}`);
          
          return (
            <div key={step} className="relative z-10 flex flex-col items-center">
              <div className={`w-5 h-5 sm:w-6 sm:h-6 rounded-full flex items-center justify-center border-2 transition-colors duration-300 ${
                isCompleted 
                  ? 'bg-black dark:bg-white border-black dark:border-white' 
                  : 'bg-white dark:bg-gray-800 border-gray-300 dark:border-gray-600'
              }`}>
                {isCompleted && <div className="w-1.5 h-1.5 sm:w-2 sm:h-2 bg-white dark:bg-black rounded-full"></div>}
              </div>
              <span className={`absolute top-7 sm:top-8 text-[9px] sm:text-[10px] font-medium uppercase tracking-wider whitespace-nowrap ${
                isCurrent ? 'text-black dark:text-white' : 'text-gray-400 dark:text-gray-500'
              }`}>
                {displayStep}
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
};

const StarRating: React.FC<{ rating?: number, onRate: (r: number) => void }> = ({ rating = 0, onRate }) => {
  return (
    <div className="flex items-center gap-1 mt-2">
      {[1, 2, 3, 4, 5].map(star => (
        <button 
          key={star} 
          onClick={() => onRate(star)}
          className="focus:outline-none hover:scale-110 transition-transform"
        >
          <Star 
            className={`w-5 h-5 sm:w-6 sm:h-6 ${star <= rating ? 'fill-yellow-400 text-yellow-400' : 'text-gray-300 dark:text-gray-600'}`} 
          />
        </button>
      ))}
    </div>
  );
};

export const Account: React.FC = () => {
  const { currentUser, orders, products, parcels, settings, rateOrder, tickets, createTicket, addTicketMessage, markTicketAsRead, language, setLanguage, theme, toggleTheme } = useAppStore();
  const t = useTranslation(language);
  const [activeTab, setActiveTab] = useState<'orders' | 'tickets' | 'loyalty' | 'settings'>('orders');
  
  const [newTicketSubject, setNewTicketSubject] = useState('');
  const [newTicketMessage, setNewTicketMessage] = useState('');
  const [replyMessage, setReplyMessage] = useState('');
  const [expandedTicket, setExpandedTicket] = useState<string | null>(null);

  if (!currentUser) {
    return null;
  }

  const myOrders = orders
    .filter(o => o.user_id === currentUser.uid)
    .sort((a, b) => b.created_at - a.created_at);

  const myTickets = tickets
    .filter(t => t.user_id === currentUser.uid)
    .sort((a, b) => b.created_at - a.created_at);

  const openTicketsCount = myTickets.filter(t => t.status === 'open').length;

  const handleCreateTicket = (e: React.FormEvent) => {
    e.preventDefault();
    if (newTicketSubject && newTicketMessage) {
      createTicket(newTicketSubject, newTicketMessage);
      setNewTicketSubject('');
      setNewTicketMessage('');
    }
  };

  const handleReply = (e: React.FormEvent, ticketId: string) => {
    e.preventDefault();
    if (replyMessage) {
      addTicketMessage(ticketId, replyMessage, false);
      setReplyMessage('');
    }
  };

  const handleExpandTicket = (ticketId: string) => {
    if (expandedTicket === ticketId) {
      setExpandedTicket(null);
    } else {
      setExpandedTicket(ticketId);
      markTicketAsRead(ticketId, false);
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 w-full">
      <div className="mb-8 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-gray-900 dark:text-white">{t('account.title')}</h1>
          <p className="text-gray-500 dark:text-gray-400 mt-2">Welcome back, {currentUser.name}</p>
        </div>
        {currentUser.badges && currentUser.badges.length > 0 && (
          <div className="flex flex-wrap gap-2">
            {currentUser.badges.map(badge => (
              <span key={badge} className="inline-flex items-center gap-1 px-3 py-1 rounded-full text-xs font-bold bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-400 border border-yellow-200 dark:border-yellow-800">
                <Award size={12} />
                {badge}
              </span>
            ))}
          </div>
        )}
      </div>

      <div className="border-b border-gray-200 dark:border-gray-700 mb-8 overflow-x-auto">
        <nav className="-mb-px flex space-x-8 min-w-max">
          <button
            onClick={() => setActiveTab('orders')}
            className={`${
              activeTab === 'orders'
                ? 'border-black dark:border-white text-black dark:text-white'
                : 'border-transparent text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-200 hover:border-gray-300 dark:hover:border-gray-600'
            } whitespace-nowrap py-4 px-1 border-b-2 font-medium text-sm transition-colors`}
          >
            {t('account.history')}
          </button>
          <button
            onClick={() => setActiveTab('tickets')}
            className={`${
              activeTab === 'tickets'
                ? 'border-black dark:border-white text-black dark:text-white'
                : 'border-transparent text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-200 hover:border-gray-300 dark:hover:border-gray-600'
            } whitespace-nowrap py-4 px-1 border-b-2 font-medium text-sm transition-colors relative`}
          >
            {t('account.tickets')}
            {myTickets.some(t => t.hasUnreadUser) && <span className="absolute top-2 right-0 w-2 h-2 bg-red-500 rounded-full"></span>}
          </button>
          <button
            onClick={() => setActiveTab('loyalty')}
            className={`${
              activeTab === 'loyalty'
                ? 'border-black dark:border-white text-black dark:text-white'
                : 'border-transparent text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-200 hover:border-gray-300 dark:hover:border-gray-600'
            } whitespace-nowrap py-4 px-1 border-b-2 font-medium text-sm transition-colors`}
          >
            {t('account.loyalty')}
          </button>
          <button
            onClick={() => setActiveTab('settings')}
            className={`${
              activeTab === 'settings'
                ? 'border-black dark:border-white text-black dark:text-white'
                : 'border-transparent text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-200 hover:border-gray-300 dark:hover:border-gray-600'
            } whitespace-nowrap py-4 px-1 border-b-2 font-medium text-sm transition-colors`}
          >
            {t('account.settings')}
          </button>
        </nav>
      </div>

      {activeTab === 'orders' && (
        <div className="bg-white dark:bg-gray-800 shadow overflow-hidden sm:rounded-lg border border-gray-200 dark:border-gray-700">
          {myOrders.length === 0 ? (
            <div className="p-8 text-center text-gray-500 dark:text-gray-400">
              You haven't placed any orders yet.
            </div>
          ) : (
            <ul role="list" className="divide-y divide-gray-200 dark:divide-gray-700">
              {myOrders.map((order) => {
                const product = products.find(p => p.id === order.product_id);
                const parcel = order.parcel_id ? parcels.find(p => p.id === order.parcel_id) : null;

                let shippingCost = { baseShipping: 0, adminCom: 0, total: 0 };
                if (parcel && order.greutate_produs) {
                  shippingCost = calculateShippingCost(order.greutate_produs, parcel.greutate_totala, parcel.cost_transport_total_ron, settings);
                }

                const totalFinal = (order.calc_product_total_ron || 0) + shippingCost.total;
                
                const variantImage = product?.variants.find(v => v.name === order.variant)?.image;
                const displayImage = variantImage || product?.image || 'https://picsum.photos/100';

                const variantText = order.variant && order.variant !== 'Default' ? `${t('product.variant')}: ${order.variant}` : '';
                const sizeText = order.size && order.size !== 'Default' ? `${t('product.size')}: ${order.size}` : '';
                const detailsText = [variantText, sizeText].filter(Boolean).join(' | ');

                return (
                  <li key={order.id} className="p-4 sm:px-6 hover:bg-gray-50 dark:hover:bg-gray-700/50 transition-colors">
                    <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-8">
                      
                      {/* Product Info */}
                      <div className="flex items-center flex-1 min-w-[250px]">
                        <img 
                          src={displayImage} 
                          alt={product?.name || 'Deleted Product'} 
                          className="w-16 h-16 sm:w-20 sm:h-20 object-cover rounded-md border border-gray-200 dark:border-gray-600"
                        />
                        <div className="ml-4">
                          <p className="text-sm font-medium text-gray-900 dark:text-white">{product?.name || 'Product unavailable'}</p>
                          {detailsText && <p className="text-xs text-gray-500 dark:text-gray-400 mt-1 font-bold text-black dark:text-white">{detailsText}</p>}
                          <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">Order ID: #{order.id.substring(0, 8).toUpperCase()}</p>
                          <p className="text-xs text-gray-500 dark:text-gray-400">Date: {new Date(order.created_at).toLocaleDateString()}</p>
                          {order.adminNotes && (
                            <div className="mt-2 text-xs text-amber-600 dark:text-amber-400 bg-amber-50 dark:bg-amber-900/30 p-2 rounded border border-amber-200 dark:border-amber-800">
                              <strong>Note:</strong> {order.adminNotes}
                            </div>
                          )}
                        </div>
                      </div>

                      {/* Status Tracking */}
                      <div className="flex-1 flex flex-col justify-center w-full lg:w-auto px-2 sm:px-4 pb-6 lg:pb-0 mt-4 lg:mt-0">
                        <OrderProgressBar status={order.status} t={t} />
                        
                        {order.status === 'received' && (
                          <div className="mt-8 text-center">
                            <p className="text-xs font-medium text-gray-500 dark:text-gray-400">Rate this product</p>
                            <div className="flex justify-center">
                              <StarRating rating={order.rating} onRate={(r) => rateOrder(order.id, r)} />
                            </div>
                          </div>
                        )}
                      </div>

                      {/* Financials */}
                      <div className="flex-1 bg-gray-50 dark:bg-gray-900 p-4 rounded-md border border-gray-100 dark:border-gray-700 min-w-[200px] mt-4 lg:mt-0">
                        <dl className="space-y-1 text-sm">
                          <div className="flex justify-between">
                            <dt className="text-gray-500 dark:text-gray-400">Product Cost:</dt>
                            <dd className="font-medium text-gray-900 dark:text-white">{formatMoney(order.calc_product_total_ron || 0)}</dd>
                          </div>
                          
                          {order.status === 'shipped' || order.status === 'received' ? (
                            <div className="flex justify-between">
                              <dt className="text-gray-500 dark:text-gray-400">Shipping:</dt>
                              <dd className="font-medium text-gray-900 dark:text-white">{formatMoney(shippingCost.total)}</dd>
                            </div>
                          ) : (
                            <div className="flex justify-between">
                              <dt className="text-gray-500 dark:text-gray-400">Int. Shipping:</dt>
                              <dd className="font-medium text-gray-900 dark:text-white">
                                <span className="text-xs italic text-gray-400 dark:text-gray-500">Pending</span>
                              </dd>
                            </div>
                          )}

                          <div className="flex justify-between border-t border-gray-200 dark:border-gray-700 pt-2 mt-2">
                            <dt className="font-bold text-gray-900 dark:text-white">Final Total:</dt>
                            <dd className="font-bold text-black dark:text-white">{formatMoney(totalFinal)}</dd>
                          </div>
                        </dl>
                      </div>

                    </div>
                  </li>
                );
              })}
            </ul>
          )}
        </div>
      )}

      {activeTab === 'tickets' && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <div className="lg:col-span-1">
            <div className="bg-white dark:bg-gray-800 p-6 rounded-lg border border-gray-200 dark:border-gray-700 shadow-sm">
              <h3 className="text-lg font-medium text-gray-900 dark:text-white mb-4">Open a Ticket</h3>
              {openTicketsCount >= 1 ? (
                <div className="p-4 bg-yellow-50 dark:bg-yellow-900/30 text-yellow-800 dark:text-yellow-200 rounded-md text-sm border border-yellow-200 dark:border-yellow-800">
                  You can only have a maximum of 1 open ticket at a time. Please wait for it to be resolved before opening a new one.
                </div>
              ) : (
                <form onSubmit={handleCreateTicket} className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">Subject</label>
                    <input required type="text" value={newTicketSubject} onChange={e => setNewTicketSubject(e.target.value)} className="mt-1 block w-full border-gray-300 dark:border-gray-600 rounded-md shadow-sm focus:ring-black dark:focus:ring-white focus:border-black dark:focus:border-white sm:text-sm bg-white dark:bg-gray-700 text-gray-900 dark:text-white" />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">Message</label>
                    <textarea required rows={4} value={newTicketMessage} onChange={e => setNewTicketMessage(e.target.value)} className="mt-1 block w-full border-gray-300 dark:border-gray-600 rounded-md shadow-sm focus:ring-black dark:focus:ring-white focus:border-black dark:focus:border-white sm:text-sm bg-white dark:bg-gray-700 text-gray-900 dark:text-white" />
                  </div>
                  <button type="submit" className="w-full flex justify-center py-2 px-4 border border-transparent rounded-md shadow-sm text-sm font-medium text-white dark:text-black bg-black dark:bg-white hover:bg-gray-800 dark:hover:bg-gray-200 transition-colors">
                    Submit Ticket
                  </button>
                </form>
              )}
            </div>
          </div>
          <div className="lg:col-span-2">
            <div className="bg-white dark:bg-gray-800 shadow overflow-hidden sm:rounded-md border border-gray-200 dark:border-gray-700">
              {myTickets.length === 0 ? (
                <div className="p-8 text-center text-gray-500 dark:text-gray-400">No support tickets found.</div>
              ) : (
                <ul className="divide-y divide-gray-200 dark:divide-gray-700">
                  {myTickets.map(ticket => (
                    <li key={ticket.id} className="flex flex-col">
                      <div 
                        className="px-4 py-4 sm:px-6 flex items-center justify-between cursor-pointer hover:bg-gray-50 dark:hover:bg-gray-700/50 transition-colors"
                        onClick={() => handleExpandTicket(ticket.id)}
                      >
                        <div className="flex items-center gap-3">
                          <MessageSquare className="text-gray-400" />
                          <div>
                            <p className="text-sm font-medium text-gray-900 dark:text-white flex items-center gap-2">
                              {ticket.subject}
                              {ticket.hasUnreadUser && <span className="w-2 h-2 bg-red-500 rounded-full"></span>}
                            </p>
                            <p className="text-xs text-gray-500 dark:text-gray-400">{new Date(ticket.created_at).toLocaleDateString()}</p>
                          </div>
                        </div>
                        <div className="flex items-center gap-4">
                          <span className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full ${ticket.status === 'open' ? 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200' : 'bg-gray-100 text-gray-800 dark:bg-gray-700 dark:text-gray-200'}`}>
                            {ticket.status}
                          </span>
                        </div>
                      </div>
                      {expandedTicket === ticket.id && (
                        <div className="px-4 py-4 sm:px-6 bg-gray-50 dark:bg-gray-900 border-t border-gray-200 dark:border-gray-700">
                          <div className="space-y-4 max-h-64 overflow-y-auto mb-4 p-2">
                            {ticket.messages.map(msg => (
                              <div key={msg.id} className={`flex flex-col ${msg.isAdmin ? 'items-start' : 'items-end'}`}>
                                <div className={`max-w-[80%] rounded-lg p-3 ${msg.isAdmin ? 'bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700' : 'bg-blue-600 text-white'}`}>
                                  <p className="text-xs font-bold mb-1 opacity-75">{msg.isAdmin ? 'Support Team' : 'You'}</p>
                                  <p className="text-sm whitespace-pre-wrap">{msg.text}</p>
                                </div>
                                <span className="text-[10px] text-gray-500 mt-1">{new Date(msg.timestamp).toLocaleString()}</span>
                              </div>
                            ))}
                          </div>
                          {ticket.status === 'open' && (
                            <form onSubmit={(e) => handleReply(e, ticket.id)} className="flex gap-2">
                              <input 
                                type="text" 
                                value={replyMessage}
                                onChange={e => setReplyMessage(e.target.value)}
                                placeholder="Type a reply..." 
                                className="flex-1 border-gray-300 dark:border-gray-600 rounded-md shadow-sm focus:ring-black dark:focus:ring-white focus:border-black dark:focus:border-white sm:text-sm bg-white dark:bg-gray-800 text-gray-900 dark:text-white px-3 py-2 border"
                              />
                              <button type="submit" className="bg-black dark:bg-white text-white dark:text-black px-4 py-2 rounded-md hover:bg-gray-800 dark:hover:bg-gray-200 transition-colors">
                                <Send size={16} />
                              </button>
                            </form>
                          )}
                        </div>
                      )}
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </div>
        </div>
      )}

      {activeTab === 'loyalty' && (
        <div className="bg-white dark:bg-gray-800 p-8 rounded-lg border border-gray-200 dark:border-gray-700 shadow-sm text-center max-w-2xl mx-auto">
          <Coins className="w-16 h-16 mx-auto text-yellow-500 mb-4" />
          <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-2">{t('account.loyalty')}</h2>
          <p className="text-gray-500 dark:text-gray-400 mb-6">{t('account.loyalty_desc')}</p>
          <div className="inline-block bg-yellow-50 dark:bg-yellow-900/30 border border-yellow-200 dark:border-yellow-800 rounded-lg px-8 py-4">
            <p className="text-sm text-yellow-800 dark:text-yellow-200 font-medium uppercase tracking-wider mb-1">Available Balance</p>
            <p className="text-4xl font-extrabold text-yellow-600 dark:text-yellow-400">{currentUser.loyaltyPoints} PTS</p>
          </div>
        </div>
      )}

      {activeTab === 'settings' && (
        <div className="max-w-2xl mx-auto bg-white dark:bg-gray-800 p-6 rounded-lg border border-gray-200 dark:border-gray-700 shadow-sm">
          <h3 className="text-lg font-medium text-gray-900 dark:text-white mb-6">{t('account.settings')}</h3>
          
          <div className="space-y-6">
            <div className="flex items-center justify-between py-4 border-b border-gray-200 dark:border-gray-700">
              <div className="flex items-center gap-3">
                {theme === 'light' ? <Sun className="text-gray-500 dark:text-gray-400" /> : <Moon className="text-gray-500 dark:text-gray-400" />}
                <span className="text-sm font-medium text-gray-900 dark:text-white">{t('account.theme')}</span>
              </div>
              <button 
                onClick={toggleTheme}
                className="px-4 py-2 bg-gray-100 dark:bg-gray-700 text-gray-900 dark:text-white rounded-md text-sm font-medium hover:bg-gray-200 dark:hover:bg-gray-600 transition-colors"
              >
                {theme === 'light' ? t('account.dark_mode') : t('account.light_mode')}
              </button>
            </div>

            <div className="flex items-center justify-between py-4">
              <div className="flex items-center gap-3">
                <Globe className="text-gray-500 dark:text-gray-400" />
                <span className="text-sm font-medium text-gray-900 dark:text-white">{t('account.language')}</span>
              </div>
              <div className="flex gap-2">
                <button 
                  onClick={() => setLanguage('en')}
                  className={`px-4 py-2 rounded-md text-sm font-medium transition-colors ${language === 'en' ? 'bg-black dark:bg-white text-white dark:text-black' : 'bg-gray-100 dark:bg-gray-700 text-gray-900 dark:text-white hover:bg-gray-200 dark:hover:bg-gray-600'}`}
                >
                  EN
                </button>
                <button 
                  onClick={() => setLanguage('ro')}
                  className={`px-4 py-2 rounded-md text-sm font-medium transition-colors ${language === 'ro' ? 'bg-black dark:bg-white text-white dark:text-black' : 'bg-gray-100 dark:bg-gray-700 text-gray-900 dark:text-white hover:bg-gray-200 dark:hover:bg-gray-600'}`}
                >
                  RO
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
