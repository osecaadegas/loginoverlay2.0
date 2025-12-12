import { useEffect, useRef } from 'react';
import './BonusList.css';

const BonusList = ({ bonuses, showStatistics, startMoney, targetMoney, onBonusClick }) => {
  const carouselRef = useRef(null);

  useEffect(() => {
    if (!carouselRef.current || bonuses.length === 0) return;

    // Create infinite loop by duplicating bonuses
    let baseBlock = [...bonuses];
    
    // If list is short, repeat until we have at least 6 items
    if (baseBlock.length < 6) {
      const original = [...baseBlock];
      while (baseBlock.length < 6) {
        baseBlock = [...baseBlock, ...original];
      }
    }

    // Calculate animation duration based on number of items
    const itemHeight = 92; // height + gap
    const baseBlockHeight = baseBlock.length * itemHeight;
    const speed = 25; // pixels per second
    const duration = baseBlockHeight / speed;
    carouselRef.current.style.animationDuration = `${duration}s`;
  }, [bonuses.length]);

  const openedCount = bonuses.filter(b => b.opened).length;

  // Create render list - duplicate for infinite scroll
  let baseBlock = bonuses.length > 0 ? [...bonuses] : [];
  if (baseBlock.length < 6 && baseBlock.length > 0) {
    const original = [...baseBlock];
    while (baseBlock.length < 6) {
      baseBlock = [...baseBlock, ...original];
    }
  }
  const renderList = [...baseBlock, ...baseBlock];

  return (
    <div className="bonus-hunter-wrapper">
      {/* Header */}
      <div className="bonus-hunter-header">
        <h1 className="bonus-hunter-title">
          <span className="title-accent">BONUS</span> HUNTER
        </h1>
        <div className="item-count">{bonuses.length} ITEMS</div>
      </div>

      {/* Carousel */}
      <div className="bonus-hunter-carousel">
        {bonuses.length === 0 ? (
          <div className="empty-state-hunter">No bonuses yet...</div>
        ) : (
          <div 
            ref={carouselRef} 
            className="carousel-content"
          >
            {renderList.map((bonus, index) => {
              const multiplier = bonus.multiplier || 0;
              const multiColor = multiplier >= 1000 ? 'multi-gold' : (multiplier >= 500 ? 'multi-green' : 'multi-blue');
              const payout = bonus.result || (bonus.betSize * multiplier);

              return (
                <div 
                  key={`${bonus.id}-${index}`} 
                  className={`slot-card ${bonus.isSuperBonus ? 'super-bonus' : ''}`}
                  onClick={() => onBonusClick && onBonusClick(bonus)}
                >
                  <img 
                    src={bonus.slot?.image || '/placeholder-slot.png'} 
                    alt={bonus.slot?.name || 'Slot'} 
                    className="slot-image"
                    onError={(e) => e.target.src = '/placeholder-slot.png'}
                  />
                  <div className="slot-info">
                    <div className="slot-name">{bonus.slot?.name || 'Unknown Slot'}</div>
                    <div className="slot-bet">Bet: €{bonus.betSize.toFixed(2)}</div>
                  </div>
                  <div className="slot-results">
                    <div className={`slot-multiplier ${multiColor}`}>
                      {multiplier > 0 ? `${multiplier.toFixed(0)}x` : '-'}
                    </div>
                    {payout > 0 && (
                      <div className="slot-payout">€{payout.toFixed(2)}</div>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};

export default BonusList;
