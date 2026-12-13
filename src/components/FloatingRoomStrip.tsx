import React from 'react';
import { RoomDefinition, RoomId } from '../types/gallery';

interface FloatingRoomStripProps {
  rooms: RoomDefinition[];
  activeRoomId: RoomId;
  onSelectRoom: (roomId: RoomId) => void;
}

export const FloatingRoomStrip: React.FC<FloatingRoomStripProps> = ({
  rooms,
  activeRoomId,
  onSelectRoom,
}) => {
  return (
    <div className="relative z-30 mx-auto -mt-12 md:-mt-14 w-[96%] max-w-7xl">
      <div
        className="flex items-center lg:justify-between gap-2 px-2.5 py-2.5 md:px-3.5 md:py-3 overflow-x-auto no-scrollbar rounded-[16px] border border-white/20 bg-neutral-950/80 backdrop-blur-xl shadow-[0_22px_55px_rgba(0,0,0,0.45)]"
        role="tablist"
        aria-label="Room Spaces Selector"
      >
        {rooms.map((room) => {
          const isActive = room.id === activeRoomId;
          return (
            <button
              key={room.id}
              type="button"
              role="tab"
              aria-selected={isActive}
              onClick={() => onSelectRoom(room.id)}
              className={`group shrink-0 flex items-center gap-2.5 px-2 py-1.5 pr-3 rounded-xl transition-all duration-300 text-left cursor-pointer ${
                isActive
                  ? 'bg-white text-neutral-950 shadow-lg ring-1 ring-amber-400/50 scale-[1.01]'
                  : 'bg-white/5 text-white/85 hover:bg-white/12 hover:text-white'
              }`}
            >
              <div className="relative w-11 h-9 md:w-12 md:h-10 rounded-lg overflow-hidden shrink-0 ring-1 ring-black/15">
                <img
                  src={room.thumbnail}
                  alt={room.name}
                  className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
                />
                {isActive && (
                  <span className="absolute bottom-1 right-1 w-2 h-2 rounded-full bg-amber-500 ring-2 ring-white" />
                )}
              </div>
              <div className="min-w-[68px]">
                <p
                  className={`text-xs font-semibold leading-tight tracking-tight whitespace-nowrap ${
                    isActive ? 'text-neutral-950' : 'text-white'
                  }`}
                >
                  {room.shortName}
                </p>
                <p
                  className={`text-[10px] mt-0.5 whitespace-nowrap ${
                    isActive ? 'text-neutral-500' : 'text-neutral-400'
                  }`}
                >
                  {room.arrangements.length} layouts
                </p>
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
};
