import '../styles/Skeleton.css';

export default function PropertyCardSkeleton() {
    return (
        <div className="skel-card">
            <div className="skeleton skel-img" />
            <div className="skel-body">
                <div className="skeleton skel-line w-70" />
                <div className="skeleton skel-line w-40" />
                <div className="skeleton skel-line w-90" />
                <div className="skeleton skel-btn" />
            </div>
        </div>
    );
}