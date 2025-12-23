import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuLabel, DropdownMenuSeparator, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { ScrollArea } from "@/components/ui/scroll-area";
import { 
  Building2, 
  User, 
  LogOut, 
  Settings, 
  Bell,
  Menu,
  X,
  Home,
  Users,
  CreditCard,
  DollarSign,
  TrendingUp,
  FileText,
  Shield,
  Calculator,
  Clock,
  BarChart3,
  Wallet,
  PiggyBank,
  Banknote,
  Receipt,
  AlertTriangle,
  HelpCircle
} from "lucide-react";

interface User {
  id: string;
  name: string;
  role: string;
  branch: string;
}

interface SidebarProps {
  user: User;
  onLogout: () => void;
  children: React.ReactNode;
}

const menuItems = [
  {
    category: "Dashboard",
    items: [
      { icon: Home, label: "Dashboard", path: "/dashboard", active: false },
      { icon: BarChart3, label: "Analytics", path: "/analytics", active: false },
    ]
  },
  {
    category: "Teller Operations",
    items: [
      { icon: Calculator, label: "Teller Interface", path: "/teller", active: true },
      { icon: Clock, label: "Transaction History", path: "/transactions", active: false },
      { icon: Receipt, label: "Daily Reports", path: "/reports", active: false },
      { icon: Wallet, label: "Till Management", path: "/till", active: false },
    ]
  },
  {
    category: "Customer Management",
    items: [
      { icon: Users, label: "Customer Accounts", path: "/customers", active: false },
      { icon: CreditCard, label: "Account Services", path: "/account-services", active: false },
      { icon: PiggyBank, label: "Savings Products", path: "/savings", active: false },
      { icon: TrendingUp, label: "Loan Services", path: "/loans", active: false },
    ]
  },
  {
    category: "Financial Operations",
    items: [
      { icon: DollarSign, label: "Wire Transfers", path: "/wire-transfers", active: false },
      { icon: Banknote, label: "Currency Exchange", path: "/currency", active: false },
      { icon: FileText, label: "Check Processing", path: "/checks", active: false },
      { icon: Shield, label: "Fraud Detection", path: "/fraud", active: false },
    ]
  },
  {
    category: "Reports & Compliance",
    items: [
      { icon: FileText, label: "Regulatory Reports", path: "/regulatory", active: false },
      { icon: AlertTriangle, label: "Compliance Alerts", path: "/compliance", active: false },
      { icon: BarChart3, label: "Branch Performance", path: "/performance", active: false },
    ]
  },
  {
    category: "Support",
    items: [
      { icon: HelpCircle, label: "Help Center", path: "/help", active: false },
      { icon: Settings, label: "System Settings", path: "/settings", active: false },
    ]
  }
];

export default function BankingLayout({ user, onLogout, children }: SidebarProps) {
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [notifications] = useState(3);

  const getUserInitials = (name: string) => {
    return name.split(' ').map(n => n[0]).join('').toUpperCase();
  };

  const getRoleColor = (role: string) => {
    switch (role.toLowerCase()) {
      case 'branch manager': return 'bg-purple-100 text-purple-800';
      case 'senior teller': return 'bg-blue-100 text-blue-800';
      case 'teller': return 'bg-green-100 text-green-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 flex">
      {/* Sidebar */}
      <AnimatePresence>
        {sidebarOpen && (
          <motion.aside
            initial={{ x: -300 }}
            animate={{ x: 0 }}
            exit={{ x: -300 }}
            transition={{ type: "spring", damping: 25, stiffness: 200 }}
            className="w-80 bg-white border-r border-slate-200 shadow-sm flex flex-col"
          >
            {/* Bank Header */}
            <div className="p-6 border-b border-slate-200">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 bg-blue-600 rounded-lg flex items-center justify-center">
                  <Building2 className="h-6 w-6 text-white" />
                </div>
                <div>
                  <h1 className="font-bold text-lg text-slate-900">SecureBank</h1>
                  <p className="text-sm text-slate-600">{user.branch}</p>
                </div>
              </div>
            </div>

            {/* Navigation Menu */}
            <ScrollArea className="flex-1 px-4 py-4">
              <nav className="space-y-6">
                {menuItems.map((category, categoryIndex) => (
                  <div key={categoryIndex}>
                    <h3 className="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-3 px-2">
                      {category.category}
                    </h3>
                    <div className="space-y-1">
                      {category.items.map((item, itemIndex) => (
                        <Button
                          key={itemIndex}
                          variant={item.active ? "secondary" : "ghost"}
                          className={`w-full justify-start h-10 px-3 ${
                            item.active 
                              ? "bg-blue-50 text-blue-700 border-r-2 border-blue-600" 
                              : "text-slate-700 hover:bg-slate-50"
                          }`}
                        >
                          <item.icon className="h-4 w-4 mr-3" />
                          <span className="text-sm">{item.label}</span>
                        </Button>
                      ))}
                    </div>
                  </div>
                ))}
              </nav>
            </ScrollArea>

            {/* User Profile Section */}
            <div className="p-4 border-t border-slate-200">
              <div className="flex items-center gap-3 p-3 rounded-lg bg-slate-50">
                <Avatar className="h-10 w-10">
                  <AvatarImage src="" />
                  <AvatarFallback className="bg-blue-600 text-white">
                    {getUserInitials(user.name)}
                  </AvatarFallback>
                </Avatar>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-slate-900 truncate">
                    {user.name}
                  </p>
                  <p className="text-xs text-slate-600">ID: {user.id}</p>
                </div>
                <Badge className={`text-xs ${getRoleColor(user.role)}`}>
                  {user.role}
                </Badge>
              </div>
            </div>
          </motion.aside>
        )}
      </AnimatePresence>

      {/* Main Content */}
      <div className="flex-1 flex flex-col">
        {/* Top Navigation Bar */}
        <header className="bg-white border-b border-slate-200 px-6 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <Button
                variant="ghost"
                size="sm"
                onClick={() => setSidebarOpen(!sidebarOpen)}
                className="p-2"
              >
                {sidebarOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
              </Button>
              <div>
                <h2 className="text-xl font-semibold text-slate-900">Teller Interface</h2>
                <p className="text-sm text-slate-600">Process customer transactions</p>
              </div>
            </div>

            <div className="flex items-center gap-4">
              {/* Notifications */}
              <Button variant="ghost" size="sm" className="relative p-2">
                <Bell className="h-5 w-5" />
                {notifications > 0 && (
                  <Badge className="absolute -top-1 -right-1 h-5 w-5 rounded-full p-0 flex items-center justify-center text-xs bg-red-500">
                    {notifications}
                  </Badge>
                )}
              </Button>

              <Separator orientation="vertical" className="h-6" />

              {/* User Dropdown */}
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button variant="ghost" className="flex items-center gap-2 p-2">
                    <Avatar className="h-8 w-8">
                      <AvatarImage src="" />
                      <AvatarFallback className="bg-blue-600 text-white text-sm">
                        {getUserInitials(user.name)}
                      </AvatarFallback>
                    </Avatar>
                    <div className="text-left hidden md:block">
                      <p className="text-sm font-medium">{user.name}</p>
                      <p className="text-xs text-slate-600">{user.role}</p>
                    </div>
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end" className="w-56">
                  <DropdownMenuLabel>
                    <div>
                      <p className="font-medium">{user.name}</p>
                      <p className="text-xs text-slate-600 font-normal">
                        {user.id} • {user.branch}
                      </p>
                    </div>
                  </DropdownMenuLabel>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem>
                    <User className="h-4 w-4 mr-2" />
                    Profile Settings
                  </DropdownMenuItem>
                  <DropdownMenuItem>
                    <Settings className="h-4 w-4 mr-2" />
                    Preferences
                  </DropdownMenuItem>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem onClick={onLogout} className="text-red-600">
                    <LogOut className="h-4 w-4 mr-2" />
                    Logout
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            </div>
          </div>
        </header>

        {/* Page Content */}
        <main className="flex-1 overflow-auto">
          {children}
        </main>
      </div>
    </div>
  );
}