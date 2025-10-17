import { useCallback, useState, useEffect } from "react";
import { Link, useLocation } from "react-router-dom";

import { BarChart3, FileText, Database, Users, Target, LineChart, ChevronDown, ChevronRight, Factory, ClipboardCheck, Cpu, Thermometer, Settings, FileSpreadsheet, MessageSquare, Building2 } from "lucide-react";
import { useSidebar } from "../context/SidebarContext";

type NavItem = {
  name: string;
  icon: React.ReactNode;
  path?: string;
  children?: NavItem[];
};

const navItems: NavItem[] = [
  {
    icon: <BarChart3 className="w-5 h-5" />,
    name: "Dashboard",
    path: "/dashboard",
  },
  {
    icon: <Users className="w-5 h-5" />,
    name: "Gestion Utilisateurs",
    path: "/users",
  },
  {
    icon: <Building2 className="w-5 h-5" />,
    name: "Gestion Clients",
    path: "/clients",
  },
  {
    icon: <Factory className="w-5 h-5" />,
    name: "Production",
    children: [
      {
        icon: <FileText className="w-4 h-4" />,
        name: "Production Quotidienne",
        path: "/daily-production",
      },
      {
        icon: <LineChart className="w-4 h-4" />,
        name: "Statistiques Production",
        path: "/production-stats",
      },
      {
        icon: <Target className="w-4 h-4" />,
        name: "Objectifs de Production",
        path: "/objectives",
      },
      {
        icon: <Database className="w-4 h-4" />,
        name: "Enregistrements",
        path: "/reports",
      },
    ],
  },
  {
    icon: <ClipboardCheck className="w-5 h-5" />,
    name: "Qualité",
    children: [
      {
        icon: <FileText className="w-4 h-4" />,
        name: "Document de Contrôle",
        path: "/quality-document",
      },
      {
        icon: <Database className="w-4 h-4" />,
        name: "Historique Documents",
        path: "/document-history",
      },
      {
        icon: <Thermometer className="w-4 h-4" />,
        name: "Contrôle Température",
        path: "/temperature",
      },
      {
        icon: <Database className="w-4 h-4" />,
        name: "Historique Température",
        path: "/temperature-history",
      },
      {
        icon: <Settings className="w-4 h-4" />,
        name: "Profil Thermique",
        path: "/thermal-profile",
      },
      {
        icon: <Database className="w-4 h-4" />,
        name: "Historique Profils",
        path: "/thermal-profile-history",
      },
      {
        icon: <FileSpreadsheet className="w-4 h-4" />,
        name: "Plan d'Export",
        path: "/export",
      },
      {
        icon: <Database className="w-4 h-4" />,
        name: "Filtrer Exports",
        path: "/export-filter",
      },
      {
        icon: <MessageSquare className="w-4 h-4" />,
        name: "Avis",
        path: "/avis",
      },
      {
        icon: <Database className="w-4 h-4" />,
        name: "Historique Avis",
        path: "/avis-history",
      },
    ],
  },
  {
    icon: <Cpu className="w-5 h-5" />,
    name: "Feeders",
    children: [
      {
        icon: <FileText className="w-4 h-4" />,
        name: "Formulaire",
        path: "/feeder-form",
      },
      {
        icon: <Database className="w-4 h-4" />,
        name: "Enregistrements",
        path: "/feeder-list",
      },
    ],
  },
];

const AppSidebar: React.FC = () => {
  const { isExpanded: isSidebarExpanded, isMobileOpen, isHovered, setIsHovered } = useSidebar();
  const location = useLocation();
  const [expandedMenus, setExpandedMenus] = useState<string[]>([]);

  const isActive = useCallback(
    (path: string) => location.pathname === path,
    [location.pathname]
  );
  
  const isMenuActive = useCallback(
    (item: NavItem) => {
      if (item.path) {
        return isActive(item.path);
      }
      if (item.children && item.children.length > 0) {
        return item.children.some(child => child.path && isActive(child.path));
      }
      return false;
    },
    [isActive]
  );

  const toggleMenu = (name: string) => {
    setExpandedMenus(prev => 
      prev.includes(name) ? prev.filter(item => item !== name) : [...prev, name]
    );
  };

  const isMenuExpanded = (name: string) => expandedMenus.includes(name);

  // Initialize expandedMenus with active menu items
  useEffect(() => {
    try {
      const activeMenus = navItems
        .filter(item => 
          item.children && 
          Array.isArray(item.children) && 
          item.children.length > 0 && 
          item.children.some(child => child && child.path && isActive(child.path))
        )
        .map(item => item.name);
      
      if (activeMenus.length > 0) {
        setExpandedMenus(activeMenus);
      }
    } catch (error) {
      console.error('Error in sidebar menu expansion:', error);
    }
  }, [location.pathname, isActive]);

  const renderMenuItems = (items: NavItem[], level = 0) => (
    <ul className={`flex flex-col ${level === 0 ? 'gap-4' : 'gap-2 mt-2 ml-2'}`}>
      {items.map((nav) => {
        const hasChildren = nav.children && nav.children.length > 0;
        const isItemActive = isMenuActive(nav);
        const menuExpanded = hasChildren && (isMenuExpanded(nav.name) || isItemActive);
        
        return (
          <li key={nav.name} className={level > 0 ? 'ml-2' : ''}>
            {nav.path && !hasChildren ? (
              <Link
                to={nav.path}
                className={`menu-item group ${
                  isActive(nav.path) ? "menu-item-active" : "menu-item-inactive"
                }`}
              >
                <span
                  className={`menu-item-icon-size ${
                    isActive(nav.path)
                      ? "menu-item-icon-active"
                      : "menu-item-icon-inactive"
                  }`}
                >
                  {nav.icon}
                </span>
                {(isSidebarExpanded || isHovered || isMobileOpen) && (
                  <span className="menu-item-text">{nav.name}</span>
                )}
              </Link>
            ) : (
              <>
                <button
                  onClick={() => toggleMenu(nav.name)}
                  className={`menu-item group w-full flex justify-between ${
                    isItemActive ? "menu-item-active" : "menu-item-inactive"
                  }`}
                >
                  <div className="flex items-center">
                    <span
                      className={`menu-item-icon-size ${
                        isItemActive
                          ? "menu-item-icon-active"
                          : "menu-item-icon-inactive"
                      }`}
                    >
                      {nav.icon}
                    </span>
                    {(isSidebarExpanded || isHovered || isMobileOpen) && (
                      <span className="menu-item-text">{nav.name}</span>
                    )}
                  </div>
                  {hasChildren && (isSidebarExpanded || isHovered || isMobileOpen) && (
                    <span className="text-gray-500 dark:text-gray-400">
                      {menuExpanded ? 
                        <ChevronDown className="w-4 h-4" /> : 
                        <ChevronRight className="w-4 h-4" />}
                    </span>
                  )}
                </button>
                {hasChildren && menuExpanded && (isSidebarExpanded || isHovered || isMobileOpen) && (
                  renderMenuItems(nav.children || [], level + 1)
                )}
              </>
            )}
          </li>
        );
      })}
    </ul>
  );

  return (
    <aside
      className={`fixed mt-16 flex flex-col lg:mt-0 top-0 px-5 left-0 bg-white dark:bg-gray-900 dark:border-gray-800 text-gray-900 h-screen transition-all duration-300 ease-in-out z-50 border-r border-gray-200 
        ${
          isSidebarExpanded || isMobileOpen
            ? "w-[290px]"
            : isHovered
            ? "w-[290px]"
            : "w-[90px]"
        }
        ${isMobileOpen ? "translate-x-0" : "-translate-x-full"}
        lg:translate-x-0`}
      onMouseEnter={() => !isSidebarExpanded && setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
    >
      <div
        className={`py-8 flex ${
          !isSidebarExpanded && !isHovered ? "lg:justify-center" : "justify-start"
        }`}
      >
        <Link to="/">
          {isSidebarExpanded || isHovered || isMobileOpen ? (
            <div className="text-xl font-bold text-gray-900 dark:text-white">
              EMS Quality Control
            </div>
          ) : (
            <div className="text-lg font-bold text-gray-900 dark:text-white">
              QC
            </div>
          )}
        </Link>
      </div>
      <div className="flex flex-col overflow-y-auto duration-300 ease-linear no-scrollbar">
        <nav className="mb-6">
          <div className="flex flex-col gap-4">
            <div>
              <h2
                className={`mb-4 text-xs uppercase flex leading-[20px] text-gray-400 ${
                  !isSidebarExpanded && !isHovered
                    ? "lg:justify-center"
                    : "justify-start"
                }`}
              >
                {isSidebarExpanded || isHovered || isMobileOpen ? (
                  "Menu"
                ) : (
                  <div className="size-6" />
                )}
              </h2>
              {renderMenuItems(navItems)}
            </div>

          </div>
        </nav>
      </div>
    </aside>
  );
};

export default AppSidebar;