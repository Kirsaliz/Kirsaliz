'use client';

import { useEffect, useState } from 'react';
import { io, Socket } from 'socket.io-client';

export default function Dashboard() {
  const [socket, setSocket] = useState<Socket | null>(null);
  const [isConnected, setIsConnected] = useState(false);
  const [players, setPlayers] = useState<any[]>([]);

  useEffect(() => {
    const newSocket = io('http://localhost:3001');
    setSocket(newSocket);

    newSocket.on('connect', () => {
      setIsConnected(true);
      newSocket.emit('register', {
        type: 'web',
        token: 'gizlisifre123' // In production, this should be from login/env
      });
    });

    newSocket.on('disconnect', () => {
      setIsConnected(false);
    });

    newSocket.on('player_list', (data) => {
      setPlayers(data);
    });

    return () => {
      newSocket.close();
    };
  }, []);

  const handleAction = (playerId: number, action: string) => {
    if (socket) {
      socket.emit('admin_action', { playerId, action });
    }
  };

  return (
    <div className="min-h-screen bg-gray-900 text-white p-8">
      <header className="mb-8 flex justify-between items-center">
        <h1 className="text-3xl font-bold">FiveM Web Panel</h1>
        <div className="flex items-center gap-2">
          <div className={`w-3 h-3 rounded-full ${isConnected ? 'bg-green-500' : 'bg-red-500'}`}></div>
          <span>{isConnected ? 'Bağlı' : 'Bağlantı Kesildi'}</span>
        </div>
      </header>

      <main>
        <div className="bg-gray-800 rounded-lg p-6">
          <h2 className="text-xl font-semibold mb-4">Aktif Oyuncular ({players.length})</h2>
          <div className="overflow-x-auto">
            <table className="w-full text-left">
              <thead>
                <tr className="border-b border-gray-700">
                  <th className="py-2">ID</th>
                  <th className="py-2">İsim</th>
                  <th className="py-2">Ping</th>
                  <th className="py-2">İşlemler</th>
                </tr>
              </thead>
              <tbody>
                {players.map((player) => (
                  <tr key={player.id} className="border-b border-gray-700 hover:bg-gray-700 transition">
                    <td className="py-3">{player.id}</td>
                    <td className="py-3">{player.name}</td>
                    <td className="py-3">{player.ping}ms</td>
                    <td className="py-3 flex gap-2">
                      <button
                        onClick={() => handleAction(player.id, 'revive')}
                        className="bg-blue-600 hover:bg-blue-700 px-3 py-1 rounded text-sm"
                      >
                        Canlandır
                      </button>
                      <button
                        onClick={() => handleAction(player.id, 'kill')}
                        className="bg-red-600 hover:bg-red-700 px-3 py-1 rounded text-sm"
                      >
                        Öldür
                      </button>
                    </td>
                  </tr>
                ))}
                {players.length === 0 && (
                  <tr>
                    <td colSpan={4} className="py-4 text-center text-gray-400">Oyuncu bulunamadı.</td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      </main>
    </div>
  );
}
