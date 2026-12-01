import React, { useState } from 'react';
import { ShieldCheck, Video, PackageCheck, MapPin, ArrowRight } from 'lucide-react';
import { CAMPUS_SAFE_ZONES, SafeZone } from '../types/market';
import { CampusSafeZoneMap } from '../components/ItemArtwork';

interface SafeZoneScreenProps {
  onFilterByZone: () => void;
}

export const SafeZoneScreen: React.FC<SafeZoneScreenProps> = ({
  onFilterByZone,
}) => {
  const [selectedZone, setSelectedZone] = useState<SafeZone>(CAMPUS_SAFE_ZONES[0]);

  return (
    <div className="flex-1 flex flex-col min-h-0 bg-[#F6F3FB]">
      <header className="bg-white px-4 py-3 border-b border-[#EFEAF7] flex items-center justify-between shrink-0">
        <div className="flex items-center gap-2">
          <span className="text-[19px] font-extrabold text-[#4E309C] tracking-tight">
            캠퍼스 안심존
          </span>
          <span className="px-2 py-0.5 rounded-full bg-[#EEE8FA] text-[#4E309C] text-[11px] font-bold">
            CCTV
          </span>
        </div>
        <span className="text-xs font-bold text-[#4E309C] flex items-center gap-1">
          <ShieldCheck className="w-4 h-4" />
          4곳 운영중
        </span>
      </header>

      <div className="flex-1 overflow-y-auto phone-scroll px-4 pt-3.5 pb-6 space-y-3.5">
        <div className="bg-white rounded-3xl p-3.5 border border-[#ECE6F5] shadow-xs">
          <CampusSafeZoneMap
            selectedZoneId={selectedZone.id}
            onSelectZone={setSelectedZone}
            compact={false}
          />
          <div className="mt-3 flex items-center justify-between gap-2">
            <div>
              <p className="text-sm font-extrabold text-[#1B1726]">
                {selectedZone.name}
              </p>
              <p className="text-xs text-[#6B647D] mt-0.5">
                {selectedZone.description}
              </p>
            </div>
            <button
              type="button"
              onClick={onFilterByZone}
              className="px-3 py-2 rounded-xl bg-[#4E309C] text-white text-xs font-bold flex items-center gap-1 shrink-0 cursor-pointer"
            >
              <span>매물 보기</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>

        <div className="space-y-2.5">
          {CAMPUS_SAFE_ZONES.map((zone) => {
            const active = zone.id === selectedZone.id;
            return (
              <button
                key={zone.id}
                type="button"
                onClick={() => setSelectedZone(zone)}
                className={`w-full text-left rounded-2xl p-3.5 border transition-all cursor-pointer ${
                  active
                    ? 'bg-[#EFEAF9] border-[#4E309C]'
                    : 'bg-white border-[#ECE6F5] hover:border-[#D4C6EE]'
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2 min-w-0">
                    <MapPin className="w-4 h-4 text-[#4E309C] shrink-0" />
                    <span className="text-[13.5px] font-extrabold text-[#1B1726] truncate">
                      {zone.name}
                    </span>
                  </div>
                  <span className="text-[11px] font-bold text-[#4E309C] shrink-0 tabular-nums">
                    도보 {zone.walkMinutes}분
                  </span>
                </div>
                <p className="text-xs text-[#5E5770] mt-1">{zone.building}</p>
                <div className="flex items-center gap-3 mt-2 text-[11px] font-semibold text-[#4E309C]">
                  <span className="inline-flex items-center gap-1">
                    <Video className="w-3.5 h-3.5" />
                    24시 CCTV 녹화
                  </span>
                  {zone.hasLocker && (
                    <span className="inline-flex items-center gap-1 text-[#6E4E00]">
                      <PackageCheck className="w-3.5 h-3.5" />
                      무인 사물함 비치
                    </span>
                  )}
                </div>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
};
