import React, { useState } from 'react';

const InteractiveProductCard = ({ product }) => {
  const [isHovered, setIsHovered] = useState(false);
  const [mousePosition, setMousePosition] = useState({ x: 0, y: 0 });

  const handleMouseMove = (e) => {
    if (!isHovered) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    setMousePosition({ x, y });
  };

  // Calculate 3D rotation based on mouse position
  // The center is width/2 and height/2
  const rotateY = isHovered ? ((mousePosition.x / 300) - 0.5) * 30 : 0;
  const rotateX = isHovered ? ((0.5 - (mousePosition.y / 400)) * 30) : 0;

  return (
    <div 
      style={{
        perspective: '1000px',
        width: '100%',
        maxWidth: '320px',
        margin: '0 auto'
      }}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => {
        setIsHovered(false);
        setMousePosition({ x: 150, y: 200 }); // reset center
      }}
      onMouseMove={handleMouseMove}
    >
      <div style={{
        position: 'relative',
        width: '100%',
        height: '420px',
        backgroundColor: 'var(--cream)',
        borderRadius: '12px',
        boxShadow: isHovered ? 'var(--shadow-lg)' : 'var(--shadow-md)',
        transition: 'transform 0.1s ease-out, box-shadow 0.3s ease',
        transformStyle: 'preserve-3d',
        transform: `rotateX(${rotateX}deg) rotateY(${rotateY}deg)`,
        overflow: 'hidden',
        cursor: 'pointer'
      }}>
        {/* Video / Image */}
        <div style={{
          width: '100%',
          height: '75%',
          position: 'relative',
          overflow: 'hidden'
        }}>
          {product.video ? (
            <video 
              src={product.video} 
              autoPlay 
              muted 
              loop 
              playsInline
              style={{
                width: '100%',
                height: '100%',
                objectFit: 'cover',
                transform: isHovered ? 'scale(1.05)' : 'scale(1)',
                transition: 'transform var(--transition-slow)'
              }}
            />
          ) : (
            <img 
              src={product.image} 
              alt={product.name}
              style={{
                width: '100%',
                height: '100%',
                objectFit: 'cover',
                transform: isHovered ? 'scale(1.05)' : 'scale(1)',
                transition: 'transform var(--transition-slow)'
              }}
            />
          )}
        </div>

        {/* Details */}
        <div style={{
          padding: '1.2rem',
          textAlign: 'center',
          backgroundColor: 'var(--cream)',
          position: 'absolute',
          bottom: 0,
          width: '100%',
          height: '25%',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'center',
          borderTop: '1px solid var(--border-light)',
          transform: 'translateZ(20px)' // Pops out in 3D
        }}>
          <h3 style={{ 
            fontSize: '1.1rem', 
            color: 'var(--maroon)',
            marginBottom: '0.2rem',
            fontFamily: 'var(--font-heading)'
          }}>
            {product.name}
          </h3>
          <p style={{ 
            color: 'var(--gold-dark)', 
            fontWeight: 500,
            fontSize: '1rem' 
          }}>
            ₹{product.price.toLocaleString('en-IN')}
          </p>
        </div>
        
        {/* Add to Cart Overlay */}
        <div style={{
          position: 'absolute',
          top: '65%',
          left: '50%',
          transform: `translate(-50%, -50%) translateZ(40px)`,
          opacity: isHovered ? 1 : 0,
          transition: 'opacity 0.3s ease',
          pointerEvents: isHovered ? 'auto' : 'none'
        }}>
          <button className="btn btn-primary" style={{ padding: '0.5rem 1.5rem', fontSize: '0.9rem' }}>
            View Details
          </button>
        </div>
      </div>
    </div>
  );
};

export default InteractiveProductCard;
