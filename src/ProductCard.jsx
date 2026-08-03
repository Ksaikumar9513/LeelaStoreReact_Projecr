import { useState, useEffect } from "react";
import "./ProductCard.css";

function ProductCard({
  id,
  name,
  price,
  originalPrice,
  discount,
  rating,
  image,
  isBestSeller,
  isWishlisted,
  AddToCart,
  isTogglelsit,
  cartQuantity,
  onIncrease,
  onDecrease,
  onCardClick
}) {
  // Reliable SVG fallback for electronics/gadgets if any image fails to load
  const defaultFallback = "https://images.unsplash.com/photo-1526738549149-8e07eca6c147?w=500&q=80";

  const [currentImg, setCurrentImg] = useState(image || defaultFallback);

  // Keep currentImg in sync whenever the image prop changes (e.g., when filtering or loading API)
  useEffect(() => {
    setCurrentImg(image || defaultFallback);
  }, [image]);

  return (
    <div className="product-card">
      {discount && <span className="discount-badge">{discount}</span>}

      {/* Wishlist Heart Button */}
      <button
        className={`Wishlisted ${isWishlisted ? "active" : ""}`}
        onClick={(e) => {
          e.stopPropagation();
          isTogglelsit();
        }}
        title={isWishlisted ? "Remove from Wishlist" : "Add to Wishlist"}
      >
        {isWishlisted ? "❤️" : "♡"}
      </button>

      {/* Product Image */}
      <div
        className="image-container"
        onClick={() => onCardClick && onCardClick(id)}
        style={{ cursor: "pointer" }}
      >
        <img
          src={currentImg}
          alt={name}
          className="product-image"
          onError={(e) => {
            // Prevent infinite loop if fallback fails
            if (currentImg !== defaultFallback) {
              setCurrentImg(defaultFallback);
            }
          }}
        />
      </div>

      {/* Product Title */}
      <h3
        className="product-name"
        onClick={() => onCardClick && onCardClick(id)}
        style={{ cursor: "pointer" }}
        title={name}
      >
        {name}
      </h3>

      {/* Rating & Bestseller Badge */}
      <div className="rating-row">
        <span className="stars">
          {"★".repeat(Math.floor(rating || 5))}
          {"✩".repeat(Math.max(0, 5 - Math.floor(rating || 5)))}
        </span>
        <span className="rating">{rating}</span>

        {isBestSeller && <span className="bestseller">BESTSELLER</span>}
      </div>

      {/* Price Row */}
      <div className="price-row">
        <span className="price">₹{Number(price).toLocaleString()}</span>

        {originalPrice && (
          <span className="original-price">₹{Number(originalPrice).toLocaleString()}</span>
        )}
      </div>

      {/* Cart Actions */}
      <div className="card-action-container">
        {cartQuantity === 0 ? (
          <button className="add-btn" onClick={AddToCart}>
            🛒 Add to Cart
          </button>
        ) : (
          <div className="cart-quantity-row">
            <button className="qty-card-btn minus" onClick={onDecrease}>
              −
            </button>
            <span className="qty-card-value">{cartQuantity}</span>
            <button className="qty-card-btn plus" onClick={onIncrease}>
              +
            </button>
          </div>
        )}
      </div>
    </div>
  );
}

export default ProductCard;
