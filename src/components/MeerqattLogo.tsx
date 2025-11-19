const MeerqattLogo = ({ size = 24 }: { size?: number }) => {
  return (
    <div 
      className="inline-flex items-center justify-center rounded-full bg-gradient-to-br from-orange-400 to-orange-600 shadow-lg"
      style={{ width: size, height: size }}
    >
      <span 
        className="font-bold text-white"
        style={{ fontSize: size * 0.6 }}
      >
        m
      </span>
    </div>
  );
};

export default MeerqattLogo;
