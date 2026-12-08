import {
  Routes,
  Route,
  Navigate
} from "react-router-dom";

import Landing from "./pages/Landing";
import Login from "./pages/Login";
import Register from "./pages/Register";
import Dashboard from "./pages/Dashboard";
import Group from "./pages/Group";
import Members from "./pages/Members";
import Expense from "./pages/Expense";
import Ledger from "./pages/Ledger";
import Finances from "./pages/Finances";
import Profile from "./pages/Profile";

import ProtectedRoute from "./components/ProtectedRoute";
import AppLayout from "./layouts/AppLayout";
import GroupLayout from "./layouts/GroupLayout";


function App() {

  return (
    <Routes>

      {/* Public Routes */}

      <Route path="/" element={<Landing />} />

      <Route path="/login" element={<Login />} />

      <Route path="/register" element={<Register />} />


      {/* Protected Routes */}

      <Route element={<ProtectedRoute />}>

        <Route element={<AppLayout />}>

          <Route
            path="/dashboard"
            element={<Dashboard />}
          />

          <Route
            path="/profile"
            element={<Profile />}
          />


          {/* Group Nested Routes */}

          <Route
            path="/groups/:groupId"
            element={<GroupLayout />}
          >

            <Route index element={<Group />} />

            <Route
              path="members"
              element={<Members />}
            />

            <Route
              path="expense/:expenseId?"
              element={<Expense />}
            />

            <Route
              path="ledger"
              element={<Ledger />}
            />

            <Route
              path="balances"
              element={<Finances />}
            />

            <Route
              path="settlement"
              element={<Finances showSettlement={true} />}
            />

          </Route>

        </Route>

      </Route>


      {/* Invalid Route */}

      <Route
        path="*"
        element={<Navigate to="/" replace />}
      />

    </Routes>
  );
}

export default App;