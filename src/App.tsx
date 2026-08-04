import { useState, createContext, useContext } from 'react';
import Dashboard from './components/Dashboard';
import MeetingsList from './components/MeetingsList';
import ActionItems from './components/ActionItems';
import OrganizationMemory from './components/OrganizationMemory';
import MeetingDetails from './components/MeetingDetails';
import Decisions from './components/Decisions';
import Risks from './components/Risks';
import Settings from './components/Settings';
import ActiveMeeting from './components/ActiveMeeting';
import './styles/dashboard.css'; // Global dashboard styles for sidebar

type ViewState = 'Dashboard' | 'Meetings' | 'Action Items' | 'Decisions' | 'Risks' | 'Organization Memory' | 'Settings' | 'Meeting Details' | 'Active Meeting';

interface NavigationContextType {
  currentView: ViewState;
  navigate: (view: ViewState, params?: any) => void;
  params?: any;
}

export const NavigationContext = createContext<NavigationContextType>({
  currentView: 'Dashboard',
  navigate: () => {},
});

export const useNavigation = () => useContext(NavigationContext);

function App() {
  const [currentView, setCurrentView] = useState<ViewState>('Dashboard');
  const [navParams, setNavParams] = useState<any>(null);

  const navigate = (view: ViewState, params?: any) => {
    setCurrentView(view);
    setNavParams(params);
  };

  const renderView = () => {
    switch (currentView) {
      case 'Dashboard': return <Dashboard />;
      case 'Meetings': return <MeetingsList />;
      case 'Action Items': return <ActionItems />;
      case 'Decisions': return <Decisions />;
      case 'Risks': return <Risks />;
      case 'Settings': return <Settings />;
      case 'Organization Memory': return <OrganizationMemory />;
      case 'Meeting Details': return <MeetingDetails />;
      case 'Active Meeting': return <ActiveMeeting />;
      default: return (
        <div style={{ padding: 24 }}>
          <h2>{currentView}</h2>
          <p>This view is under construction.</p>
        </div>
      );
    }
  };

  const navItems: ViewState[] = [
    'Dashboard', 'Meetings', 'Action Items', 'Decisions', 'Risks', 'Organization Memory'
  ];

  return (
    <NavigationContext.Provider value={{ currentView, navigate, params: navParams }}>
      <div className="app-container">
        {/* Sidebar Navigation */}
        <aside className="sidebar">
          <h2>Minutes AI</h2>
          {navItems.map(item => (
            <div 
              key={item}
              className={`nav-item ${currentView === item ? 'active' : ''}`}
              onClick={() => navigate(item)}
            >
              {item}
            </div>
          ))}
          
          <div style={{ marginTop: 'auto' }}>
            <div 
              className={`nav-item ${currentView === 'Settings' ? 'active' : ''}`}
              onClick={() => navigate('Settings')}
            >
              Settings
            </div>
          </div>
        </aside>

        {/* Main Content Area */}
        <main className="main-content">
          {renderView()}
        </main>
      </div>
    </NavigationContext.Provider>
  );
}

export default App;
