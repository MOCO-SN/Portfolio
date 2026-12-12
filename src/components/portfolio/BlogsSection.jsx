import { useState } from 'react';
import { blogs } from '../../data/blogs';
import SkeletonImage from './SkeletonImage';

const TRUNCATE_LIMIT = 250;

function BlogItem({ blog }) {
  const [expanded, setExpanded] = useState(false);
  const needsShowMore = blog.description.length > TRUNCATE_LIMIT;
  const truncatedDescription = needsShowMore
    ? `${blog.description.substring(0, TRUNCATE_LIMIT)}...`
    : blog.description;

  return (
    <div className="blogs-main">
      <div className="blogs-imgs">
        <SkeletonImage
          loading="lazy"
          className="img-blog"
          wrapperClassName="blog-img-wrap"
          src={blog.image}
          alt={blog.title}
        />
      </div>
      <div className="blog-content">
        <h2 className="blog-title">{blog.title}</h2>
        <div className="disc">
          Posted by {blog.author} on{' '}
          <a href="#blog-section" onClick={(e) => e.preventDefault()}>
            {blog.date}
          </a>
        </div>
        <div className="blog-description-wrapper">
          <p className="blog-description">
            {expanded || !needsShowMore ? (
              <span className="full-desc">{blog.description}</span>
            ) : (
              <span className="short-desc">{truncatedDescription}</span>
            )}
          </p>
          {needsShowMore && (
            <button
              type="button"
              className="toggle-description-btn"
              onClick={() => setExpanded((prev) => !prev)}
            >
              {expanded ? 'Show Less' : 'Show More'}
            </button>
          )}
        </div>
      </div>
    </div>
  );
}

export default function BlogsSection() {
  return (
    <section id="blog-section">
      <h3>
        Blogs
        <hr />
      </h3>
      <div id="blogsContainer">
        {blogs.map((blog) => (
          <BlogItem key={`${blog.title}-${blog.date}`} blog={blog} />
        ))}
      </div>
    </section>
  );
}
