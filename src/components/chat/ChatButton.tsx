"use client";

import { useState } from 'react';
import { useSession } from 'next-auth/react';
import { MessageCircle, Send, X } from 'lucide-react';

interface ChatButtonProps {
  userId: string;
  userName: string;
  userRole: 'MENTOR' | 'MENTEE';
}

export function ChatButton({ userId, userName, userRole }: ChatButtonProps) {
  const { data: session } = useSession();
  const [showModal, setShowModal] = useState(false);
  const [message, setMessage] = useState('');
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);

  if (!session || session.user.id === userId) {
    return null; // Don't show chat button for self or unauthenticated users
  }

  const handleSendChatRequest = async () => {
    if (!message.trim()) return;

    setLoading(true);
    try {
      const response = await fetch('/api/chat/request', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          receiverId: userId,
          message: message.trim()
        })
      });

      if (response.ok) {
        setSuccess(true);
        setTimeout(() => {
          setShowModal(false);
          setSuccess(false);
          setMessage('');
        }, 2000);
      } else {
        const error = await response.json();
        alert(`Error: ${error.error}`);
      }
    } catch (error) {
      console.error('Error sending chat request:', error);
      alert('Failed to send chat request');
    } finally {
      setLoading(false);
    }
  };

  const getPlaceholderMessage = () => {
    const currentUserRole = session?.user.role;
    if (currentUserRole === 'MENTEE' && userRole === 'MENTOR') {
      return `Hi ${userName}, I'd love to connect and learn from your experience. Could we chat about...`;
    } else if (currentUserRole === 'MENTOR' && userRole === 'MENTEE') {
      return `Hi ${userName}, I'd be happy to help with your career journey. What would you like to discuss?`;
    } else {
      return `Hi ${userName}, I'd like to connect with you to discuss...`;
    }
  };

  return (
    <>
      {/* Chat Button */}
      <button
        onClick={() => setShowModal(true)}
        className="flex items-center justify-center w-full bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition-colors"
      >
        <MessageCircle className="w-4 h-4 mr-2" />
        Start Chat
      </button>

      {/* Modal */}
      {showModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-lg max-w-md w-full p-6">
            {success ? (
              <div className="text-center">
                <div className="w-12 h-12 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
                  <Send className="w-6 h-6 text-green-600" />
                </div>
                <h3 className="text-lg font-semibold text-gray-900 mb-2">
                  Chat Request Sent!
                </h3>
                <p className="text-gray-600">
                  {userName} will be notified and can accept or decline your request.
                </p>
              </div>
            ) : (
              <>
                <div className="flex items-center justify-between mb-4">
                  <h3 className="text-lg font-semibold text-gray-900">
                    Send Chat Request to {userName}
                  </h3>
                  <button
                    onClick={() => setShowModal(false)}
                    className="text-gray-400 hover:text-gray-600"
                  >
                    <X className="w-5 h-5" />
                  </button>
                </div>

                <p className="text-sm text-gray-600 mb-4">
                  Send a message to introduce yourself and explain why you'd like to chat.
                  {userName} can accept or decline your request.
                </p>

                <textarea
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  placeholder={getPlaceholderMessage()}
                  className="w-full p-3 border border-gray-300 rounded-lg resize-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  rows={4}
                  maxLength={500}
                />

                <div className="flex justify-between items-center mt-2 mb-4">
                  <span className="text-xs text-gray-500">
                    {message.length}/500 characters
                  </span>
                </div>

                <div className="flex space-x-3">
                  <button
                    onClick={() => setShowModal(false)}
                    className="flex-1 px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50"
                    disabled={loading}
                  >
                    Cancel
                  </button>
                  <button
                    onClick={handleSendChatRequest}
                    disabled={!message.trim() || loading}
                    className="flex-1 bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center"
                  >
                    {loading ? (
                      <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
                    ) : (
                      <>
                        <Send className="w-4 h-4 mr-2" />
                        Send Request
                      </>
                    )}
                  </button>
                </div>
              </>
            )}
          </div>
        </div>
      )}
    </>
  );
}