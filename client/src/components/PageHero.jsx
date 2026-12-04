import React from "react";
import { Link, useNavigate } from "react-router-dom";
import { ArrowLeft } from "lucide-react";

export default function PageHero({ crumb, breadcrumb, title, text, subtitle, showBack = true }) {
  const navigate = useNavigate();
  const displayCrumb = crumb || breadcrumb;
  const displayText = text || subtitle;

  return (
    <section className="page-hero">
      <div className="container">
        <div className="page-hero-top">
          <div className="crumbs">
            <Link to="/">Home</Link>
            {displayCrumb ? <> / {displayCrumb}</> : null}
          </div>
          {showBack && (
            <button
              type="button"
              className="page-back-btn"
              onClick={() => navigate(-1)}
            >
              <ArrowLeft size={14} />
              <span>Back</span>
            </button>
          )}
        </div>
        <h1>{title}</h1>
        {displayText && <p>{displayText}</p>}
      </div>
    </section>
  );
}
