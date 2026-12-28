import "../styles/PageHeader.css";

const PageHeader = ({ icon: Icon, title, subtitle, action, theme = "indigo" }) => {
  return (
    <div className={`sf-page-header theme-${theme}`}>
      <div className="sf-page-header-left">
        {Icon && (
          <div className="sf-page-header-icon">
            <Icon size={24} />
          </div>
        )}
        <div className="sf-page-header-text">
          <h2>{title}</h2>
          {subtitle && <p>{subtitle}</p>}
        </div>
      </div>

      {action && <div className="sf-page-header-action">{action}</div>}
    </div>
  );
};

export default PageHeader;