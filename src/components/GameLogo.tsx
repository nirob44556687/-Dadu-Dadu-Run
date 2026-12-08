import React from 'react';
import { PowerUpType } from '../game/types';

export const GameLogo: React.FC<{ compact?: boolean }> = ({ compact = false }) => {
  return (
    <img
      src="/sprites/logo.png"
      alt="Dadu Dadi Run - Run for Money!"
      draggable={false}
      className={
        compact
          ? 'w-44 h-auto select-none object-contain drop-shadow-md'
          : 'w-64 max-w-[82%] h-auto select-none object-contain drop-shadow-[0_6px_14px_rgba(0,0,0,0.5)]'
      }
    />
  );
};

export const CoinIcon: React.FC<{ className?: string }> = ({ className = 'w-5 h-5' }) => (
  <img
    src="/sprites/coin.png"
    alt=""
    aria-hidden="true"
    draggable={false}
    className={`select-none object-contain ${className}`}
  />
);

export const MoneyBagIcon: React.FC<{ className?: string }> = ({ className = 'w-6 h-6' }) => (
  <img
    src="/sprites/moneybag.png"
    alt=""
    aria-hidden="true"
    draggable={false}
    className={`select-none object-contain ${className}`}
  />
);

export const TreasureBagIcon: React.FC<{ className?: string }> = ({ className = 'w-7 h-7' }) => (
  <img
    src="/sprites/treasurebag.png"
    alt=""
    aria-hidden="true"
    draggable={false}
    className={`select-none object-contain ${className}`}
  />
);

export const ShopSpriteIcon: React.FC<{ className?: string }> = ({ className = 'w-6 h-6' }) => (
  <img
    src="/sprites/icon_shop.png"
    alt=""
    aria-hidden="true"
    draggable={false}
    className={`select-none object-contain ${className}`}
  />
);

export const HeartSpriteIcon: React.FC<{ className?: string }> = ({ className = 'w-6 h-6' }) => (
  <img
    src="/sprites/icon_heart.png"
    alt=""
    aria-hidden="true"
    draggable={false}
    className={`select-none object-contain ${className}`}
  />
);

export const TimerSpriteIcon: React.FC<{ className?: string }> = ({ className = 'w-6 h-6' }) => (
  <img
    src="/sprites/icon_timer.png"
    alt=""
    aria-hidden="true"
    draggable={false}
    className={`select-none object-contain ${className}`}
  />
);

export const CrownSpriteIcon: React.FC<{ className?: string }> = ({ className = 'w-6 h-6' }) => (
  <img
    src="/sprites/icon_crown.png"
    alt=""
    aria-hidden="true"
    draggable={false}
    className={`select-none object-contain ${className}`}
  />
);

export const MedalSpriteIcon: React.FC<{ className?: string }> = ({ className = 'w-6 h-6' }) => (
  <img
    src="/sprites/icon_medal.png"
    alt=""
    aria-hidden="true"
    draggable={false}
    className={`select-none object-contain ${className}`}
  />
);

export const PowerUpIcon: React.FC<{ type: PowerUpType; className?: string }> = ({
  type,
  className = 'w-5 h-5',
}) => {
  switch (type) {
    case 'magnet':
      return (
        <img
          src="/sprites/power_magnet.png"
          alt=""
          aria-hidden="true"
          draggable={false}
          className={`select-none object-contain ${className}`}
        />
      );
    case 'double':
      return (
        <img
          src="/sprites/power_double.png"
          alt=""
          aria-hidden="true"
          draggable={false}
          className={`select-none object-contain ${className}`}
        />
      );
    case 'multiplier':
      return (
        <img
          src="/sprites/power_multiplier.png"
          alt=""
          aria-hidden="true"
          draggable={false}
          className={`select-none object-contain ${className}`}
        />
      );
    case 'speed':
      return (
        <img
          src="/sprites/power_speed.png"
          alt=""
          aria-hidden="true"
          draggable={false}
          className={`select-none object-contain ${className}`}
        />
      );
    case 'shield':
      return (
        <img
          src="/sprites/power_shield.png"
          alt=""
          aria-hidden="true"
          draggable={false}
          className={`select-none object-contain ${className}`}
        />
      );
    case 'freeze':
      return (
        <img
          src="/sprites/power_freeze.png"
          alt=""
          aria-hidden="true"
          draggable={false}
          className={`select-none object-contain ${className}`}
        />
      );
    case 'superjump':
      return (
        <img
          src="/sprites/power_superjump.png"
          alt=""
          aria-hidden="true"
          draggable={false}
          className={`select-none object-contain ${className}`}
        />
      );
  }
};
