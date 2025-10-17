import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { 
  Users, 
  MessageSquare, 
  TrendingUp, 
  TrendingDown, 
  Minus,
  Crown,
  User,
  ChevronDown,
  ChevronRight,
  RefreshCw,
  Eye,
  ExternalLink,
  X,
  Calendar,
  FileText,
  Download
} from "lucide-react";
import Button from "../ui/button/Button";
import { factoryAPI } from "../../services/api";

interface UserAvisStats {
  userId: string;
  userName: string;
  userRole?: string;
  avisCount: number;
  lastAvisDate?: string;
}

interface AvisRecord {
  id: string;
  controller: string;
  userId?: string;
  userName: string;
  fileName?: string;
  fileUrl?: string;
  fileType?: string;
  fileSize?: number;
  notes?: string;
  createdAt: string;
  updatedAt: string;
}

interface AvisStatsData {
  totalUsers: number;
  totalAvis: number;
  averageAvisPerUser: number;
  maxUser: UserAvisStats | null;
  minUser: UserAvisStats | null;
  userStats: UserAvisStats[];
}

export default function AvisUsersStats() {
  const navigate = useNavigate();
  const [statsData, setStatsData] = useState<AvisStatsData>({
    totalUsers: 0,
    totalAvis: 0,
    averageAvisPerUser: 0,
    maxUser: null,
    minUser: null,
    userStats: []
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [expandedCategories, setExpandedCategories] = useState({
    max: true,
    between: false,
    min: true
  });
  
  // Modal state for showing user's AVIS
  const [showUserAvisModal, setShowUserAvisModal] = useState(false);
  const [selectedUser, setSelectedUser] = useState<UserAvisStats | null>(null);
  const [userAvisRecords, setUserAvisRecords] = useState<AvisRecord[]>([]);
  const [loadingUserAvis, setLoadingUserAvis] = useState(false);

  useEffect(() => {
    loadAvisStats();
  }, []);

  const loadAvisStats = async () => {
    setLoading(true);
    setError("");
    
    try {
      // Load AVIS records and users
      const [avisResponse, usersResponse] = await Promise.all([
        factoryAPI.getAvisRecords(),
        factoryAPI.getUsers()
      ]);

      if (!avisResponse.success || !usersResponse.success) {
        throw new Error("Failed to load data");
      }

      const avisRecords = avisResponse.data || [];
      const users = usersResponse.data || [];

      // Calculate stats per user
      const userStatsMap = new Map<string, UserAvisStats>();

      // Initialize all users with 0 avis
      users.forEach(user => {
        userStatsMap.set(user.id, {
          userId: user.id,
          userName: `${user.nom} ${user.prenom}`,
          userRole: user.role,
          avisCount: 0
        });
      });

      // Count AVIS per user
      avisRecords.forEach(avis => {
        if (avis.userId && userStatsMap.has(avis.userId)) {
          const userStat = userStatsMap.get(avis.userId)!;
          userStat.avisCount++;
          
          // Update last avis date
          if (!userStat.lastAvisDate || new Date(avis.createdAt) > new Date(userStat.lastAvisDate)) {
            userStat.lastAvisDate = avis.createdAt;
          }
        } else if (avis.userName && !avis.userId) {
          // Handle users without userId (manual entries)
          const existingUser = Array.from(userStatsMap.values()).find(
            user => user.userName.toLowerCase() === avis.userName.toLowerCase()
          );
          
          if (!existingUser) {
            const manualUserId = `manual_${avis.userName.replace(/\s+/g, '_')}`;
            if (!userStatsMap.has(manualUserId)) {
              userStatsMap.set(manualUserId, {
                userId: manualUserId,
                userName: avis.userName,
                avisCount: 1,
                lastAvisDate: avis.createdAt
              });
            } else {
              const userStat = userStatsMap.get(manualUserId)!;
              userStat.avisCount++;
              if (!userStat.lastAvisDate || new Date(avis.createdAt) > new Date(userStat.lastAvisDate)) {
                userStat.lastAvisDate = avis.createdAt;
              }
            }
          }
        }
      });

      const userStats = Array.from(userStatsMap.values()).sort((a, b) => b.avisCount - a.avisCount);
      
      // Calculate overall stats
      const totalUsers = userStats.length;
      const totalAvis = avisRecords.length;
      const averageAvisPerUser = totalUsers > 0 ? totalAvis / totalUsers : 0;
      
      // Find max and min users (excluding users with 0 avis for min)
      const usersWithAvis = userStats.filter(user => user.avisCount > 0);
      const maxUser = userStats.length > 0 ? userStats[0] : null;
      const minUser = usersWithAvis.length > 0 ? usersWithAvis[usersWithAvis.length - 1] : null;

      setStatsData({
        totalUsers,
        totalAvis,
        averageAvisPerUser,
        maxUser,
        minUser,
        userStats
      });

    } catch (error) {
      console.error("Error loading AVIS stats:", error);
      setError("Erreur lors du chargement des statistiques AVIS");
    } finally {
      setLoading(false);
    }
  };

  const toggleCategory = (category: 'max' | 'between' | 'min') => {
    setExpandedCategories(prev => ({
      ...prev,
      [category]: !prev[category]
    }));
  };

  const handleShowUserAvis = async (user: UserAvisStats) => {
    setSelectedUser(user);
    setLoadingUserAvis(true);
    setShowUserAvisModal(true);
    
    try {
      const response = await factoryAPI.getAvisRecords();
      if (response.success) {
        const allAvis = response.data || [];
        // Filter AVIS for this specific user
        const userAvis = allAvis.filter(avis => {
          if (user.userId.startsWith('manual_')) {
            // For manual users, match by userName
            return avis.userName.toLowerCase() === user.userName.toLowerCase();
          } else {
            // For registered users, match by userId or userName
            return avis.userId === user.userId || 
                   avis.userName.toLowerCase() === user.userName.toLowerCase();
          }
        });
        
        setUserAvisRecords(userAvis);
      } else {
        console.error("Failed to load user AVIS");
        setUserAvisRecords([]);
      }
    } catch (error) {
      console.error("Error loading user AVIS:", error);
      setUserAvisRecords([]);
    } finally {
      setLoadingUserAvis(false);
    }
  };

  const handleCloseUserAvisModal = () => {
    setShowUserAvisModal(false);
    setSelectedUser(null);
    setUserAvisRecords([]);
  };

  const handleNavigateToAvisHistory = (userName?: string) => {
    // Navigate to AVIS history page with user filter
    const searchParams = new URLSearchParams();
    if (userName) {
      searchParams.set('userName', userName);
    }
    navigate(`/avis-history?${searchParams.toString()}`);
  };

  const handleDownloadFile = async (avis: AvisRecord) => {
    if (!avis.fileUrl) return;
    
    try {
      const response = await factoryAPI.downloadAvisFile(avis.id);
      const blob = await response.blob();
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.style.display = 'none';
      a.href = url;
      a.download = avis.fileName || 'download';
      document.body.appendChild(a);
      a.click();
      window.URL.revokeObjectURL(url);
      document.body.removeChild(a);
    } catch (error) {
      console.error("Error downloading file:", error);
    }
  };

  const formatDate = (dateString?: string) => {
    if (!dateString) return "Jamais";
    return new Date(dateString).toLocaleDateString("fr-FR", {
      day: "2-digit",
      month: "2-digit",
      year: "numeric"
    });
  };

  const getCategoryUsers = (category: 'max' | 'between' | 'min') => {
    const { userStats, maxUser, minUser } = statsData;
    
    if (!maxUser || !minUser) return [];
    
    switch (category) {
      case 'max':
        return userStats.filter(user => user.avisCount === maxUser.avisCount);
      case 'min':
        return userStats.filter(user => user.avisCount === minUser.avisCount && user.avisCount > 0);
      case 'between':
        return userStats.filter(user => 
          user.avisCount > minUser.avisCount && 
          user.avisCount < maxUser.avisCount
        ).slice(0, 5); // Show top 5 in between category
      default:
        return [];
    }
  };

  const getCategoryIcon = (category: 'max' | 'between' | 'min') => {
    switch (category) {
      case 'max':
        return <Crown className="w-4 h-4 text-yellow-600 dark:text-yellow-400" />;
      case 'between':
        return <Minus className="w-4 h-4 text-blue-600 dark:text-blue-400" />;
      case 'min':
        return <TrendingDown className="w-4 h-4 text-gray-600 dark:text-gray-400" />;
    }
  };

  const getCategoryTitle = (category: 'max' | 'between' | 'min') => {
    switch (category) {
      case 'max':
        return "Plus d'AVIS";
      case 'between':
        return "Moyennement actifs";
      case 'min':
        return "Moins d'AVIS";
    }
  };

  const getCategoryColor = (category: 'max' | 'between' | 'min') => {
    switch (category) {
      case 'max':
        return "text-yellow-600 dark:text-yellow-400";
      case 'between':
        return "text-blue-600 dark:text-blue-400";
      case 'min':
        return "text-gray-600 dark:text-gray-400";
    }
  };

  if (loading) {
    return (
      <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-200 dark:border-gray-700 p-6">
        <div className="flex items-center justify-center py-8">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
          <span className="ml-2 text-gray-600 dark:text-gray-400">Chargement des statistiques AVIS...</span>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-200 dark:border-gray-700 p-6">
        <div className="text-center py-8">
          <p className="text-red-600 dark:text-red-400 mb-4">{error}</p>
          <Button onClick={loadAvisStats} className="flex items-center gap-2">
            <RefreshCw className="w-4 h-4" />
            Réessayer
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-200 dark:border-gray-700 p-6">
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center gap-3">
          <div className="p-2 bg-blue-100 dark:bg-blue-900/20 rounded-lg">
            <MessageSquare className="w-6 h-6 text-blue-600 dark:text-blue-400" />
          </div>
          <div>
            <h3 className="text-lg font-semibold text-gray-800 dark:text-white">
              Statistiques AVIS par Utilisateur
            </h3>
            <p className="text-sm text-gray-500 dark:text-gray-400">
              Distribution des AVIS par utilisateurs
            </p>
          </div>
        </div>
        <Button
          onClick={loadAvisStats}
          variant="ghost"
          size="sm"
          className="text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-200"
        >
          <RefreshCw className="w-4 h-4" />
        </Button>
      </div>

      {/* Summary Stats */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
        <div className="text-center p-4 bg-gray-50 dark:bg-gray-700/50 rounded-lg">
          <div className="text-2xl font-bold text-gray-800 dark:text-white">
            {statsData.totalUsers}
          </div>
          <div className="text-sm text-gray-500 dark:text-gray-400">
            Utilisateurs total
          </div>
        </div>
        
        <div className="text-center p-4 bg-gray-50 dark:bg-gray-700/50 rounded-lg">
          <div className="text-2xl font-bold text-blue-600 dark:text-blue-400">
            {statsData.totalAvis}
          </div>
          <div className="text-sm text-gray-500 dark:text-gray-400">
            Total AVIS
          </div>
        </div>
        
        <div className="text-center p-4 bg-gray-50 dark:bg-gray-700/50 rounded-lg">
          <div className="text-2xl font-bold text-green-600 dark:text-green-400">
            {statsData.averageAvisPerUser.toFixed(1)}
          </div>
          <div className="text-sm text-gray-500 dark:text-gray-400">
            Moyenne par utilisateur
          </div>
        </div>
      </div>

      {/* Tree Structure */}
      <div className="space-y-3">
        {(['max', 'between', 'min'] as const).map((category) => {
          const categoryUsers = getCategoryUsers(category);
          const isExpanded = expandedCategories[category];
          
          if (categoryUsers.length === 0 && category === 'between') return null;
          
          return (
            <div key={category} className="border border-gray-200 dark:border-gray-700 rounded-lg">
              {/* Category Header */}
              <button
                onClick={() => toggleCategory(category)}
                className="w-full flex items-center justify-between p-4 hover:bg-gray-50 dark:hover:bg-gray-700/50 transition-colors"
              >
                <div className="flex items-center gap-3">
                  {getCategoryIcon(category)}
                  <span className={`font-medium ${getCategoryColor(category)}`}>
                    {getCategoryTitle(category)}
                  </span>
                  <span className="text-sm text-gray-500 dark:text-gray-400">
                    ({categoryUsers.length} utilisateur{categoryUsers.length > 1 ? 's' : ''})
                  </span>
                </div>
                {isExpanded ? (
                  <ChevronDown className="w-4 h-4 text-gray-400" />
                ) : (
                  <ChevronRight className="w-4 h-4 text-gray-400" />
                )}
              </button>

              {/* Category Content */}
              {isExpanded && (
                <div className="border-t border-gray-200 dark:border-gray-700 p-4">
                  <div className="space-y-3">
                    {categoryUsers.map((user) => (
                      <div
                        key={user.userId}
                        className="flex items-center justify-between p-3 bg-gray-50 dark:bg-gray-700/50 rounded-lg"
                      >
                        <div className="flex items-center gap-3">
                          <div className="p-2 bg-white dark:bg-gray-600 rounded-full">
                            <User className="w-4 h-4 text-gray-600 dark:text-gray-300" />
                          </div>
                          <div>
                            <div className="font-medium text-gray-800 dark:text-white">
                              {user.userName}
                            </div>
                            {user.userRole && (
                              <div className="text-xs text-gray-500 dark:text-gray-400">
                                {user.userRole}
                              </div>
                            )}
                          </div>
                        </div>
                        
                        <div className="flex items-center gap-3">
                          <div className="text-right">
                            <div className="flex items-center gap-2">
                              <MessageSquare className="w-4 h-4 text-blue-500" />
                              <span className="font-bold text-gray-800 dark:text-white">
                                {user.avisCount}
                              </span>
                            </div>
                            <div className="text-xs text-gray-500 dark:text-gray-400">
                              Dernier: {formatDate(user.lastAvisDate)}
                            </div>
                          </div>
                          
                          <Button
                            onClick={() => handleShowUserAvis(user)}
                            size="sm"
                            className="flex items-center gap-1 px-3 py-1 text-xs"
                            title={`Voir tous les AVIS de ${user.userName}`}
                          >
                            <Eye className="w-3 h-3" />
                            Voir AVIS
                          </Button>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          );
        })}
      </div>

      {/* No Data Message */}
      {statsData.totalAvis === 0 && (
        <div className="text-center py-8">
          <MessageSquare className="w-12 h-12 text-gray-400 mx-auto mb-4" />
          <p className="text-gray-500 dark:text-gray-400">
            Aucun AVIS enregistré pour le moment
          </p>
        </div>
      )}

      {/* User AVIS Modal */}
      {showUserAvisModal && selectedUser && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white dark:bg-gray-800 rounded-xl shadow-xl max-w-6xl w-full max-h-[90vh] overflow-y-auto">
            {/* Modal Header */}
            <div className="flex items-center justify-between p-6 border-b border-gray-200 dark:border-gray-700">
              <div className="flex items-center gap-3">
                <MessageSquare className="w-6 h-6 text-blue-600 dark:text-blue-400" />
                <div>
                  <h2 className="text-xl font-semibold text-gray-800 dark:text-white">
                    AVIS de {selectedUser.userName}
                  </h2>
                  <p className="text-sm text-gray-500 dark:text-gray-400">
                    {selectedUser.userRole && `${selectedUser.userRole} • `}
                    {selectedUser.avisCount} AVIS au total
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <Button
                  onClick={() => handleNavigateToAvisHistory(selectedUser.userName)}
                  className="flex items-center gap-2 px-3 py-2 text-sm"
                  variant="outline"
                >
                  <ExternalLink className="w-4 h-4" />
                  Voir dans l'historique
                </Button>
                <Button
                  onClick={handleCloseUserAvisModal}
                  variant="ghost"
                  size="sm"
                  className="text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-200"
                >
                  <X className="w-5 h-5" />
                </Button>
              </div>
            </div>

            {/* Modal Content */}
            <div className="p-6">
              {loadingUserAvis ? (
                <div className="flex items-center justify-center py-12">
                  <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
                  <span className="ml-2 text-gray-600 dark:text-gray-400">Chargement des AVIS...</span>
                </div>
              ) : userAvisRecords.length === 0 ? (
                <div className="text-center py-12">
                  <MessageSquare className="w-12 h-12 text-gray-400 mx-auto mb-4" />
                  <p className="text-gray-500 dark:text-gray-400">
                    Aucun AVIS trouvé pour cet utilisateur
                  </p>
                </div>
              ) : (
                <div className="space-y-4">
                  {userAvisRecords.map((avis) => (
                    <div
                      key={avis.id}
                      className="border border-gray-200 dark:border-gray-700 rounded-lg p-4 hover:bg-gray-50 dark:hover:bg-gray-700/50 transition-colors"
                    >
                      <div className="flex items-start justify-between">
                        <div className="flex-1">
                          <div className="flex items-center gap-3 mb-2">
                            <div className="flex items-center gap-2">
                              <User className="w-4 h-4 text-gray-500" />
                              <span className="font-medium text-gray-800 dark:text-white">
                                {avis.controller}
                              </span>
                            </div>
                            <div className="flex items-center gap-2 text-sm text-gray-500 dark:text-gray-400">
                              <Calendar className="w-4 h-4" />
                              {new Date(avis.createdAt).toLocaleDateString("fr-FR", {
                                year: "numeric",
                                month: "2-digit",
                                day: "2-digit",
                                hour: "2-digit",
                                minute: "2-digit"
                              })}
                            </div>
                          </div>

                          {/* File Info */}
                          {avis.fileName && (
                            <div className="flex items-center gap-2 mb-2">
                              <FileText className="w-4 h-4 text-blue-500" />
                              <span className="text-sm text-gray-600 dark:text-gray-300">
                                {avis.fileName}
                              </span>
                              <span className="text-xs text-gray-500">
                                ({avis.fileType})
                              </span>
                            </div>
                          )}

                          {/* Notes */}
                          {avis.notes && (
                            <div className="mt-2">
                              <p className="text-sm text-gray-600 dark:text-gray-300 bg-gray-50 dark:bg-gray-700 p-3 rounded-lg">
                                {avis.notes}
                              </p>
                            </div>
                          )}
                        </div>

                        {/* Actions */}
                        <div className="flex items-center gap-2 ml-4">
                          {avis.fileUrl && (
                            <Button
                              onClick={() => handleDownloadFile(avis)}
                              size="sm"
                              variant="outline"
                              className="flex items-center gap-1"
                            >
                              <Download className="w-3 h-3" />
                              Télécharger
                            </Button>
                          )}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Modal Footer */}
            <div className="flex items-center justify-between p-6 border-t border-gray-200 dark:border-gray-700">
              <div className="text-sm text-gray-500 dark:text-gray-400">
                {userAvisRecords.length} AVIS trouvé{userAvisRecords.length > 1 ? 's' : ''}
              </div>
              <div className="flex items-center gap-3">
                <Button
                  onClick={() => handleNavigateToAvisHistory(selectedUser.userName)}
                  className="flex items-center gap-2"
                  variant="outline"
                >
                  <ExternalLink className="w-4 h-4" />
                  Ouvrir dans l'historique
                </Button>
                <Button
                  onClick={handleCloseUserAvisModal}
                  variant="outline"
                >
                  Fermer
                </Button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
