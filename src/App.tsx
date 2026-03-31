import { Switch, Route } from "wouter";
import Layout from "@/components/Layout";
import Dashboard from "@/pages/Dashboard";
import Tasks from "@/pages/Tasks";
import TaskDetail from "@/pages/TaskDetail";
import Content from "@/pages/Content";
import Documents from "@/pages/Documents";
import AITools from "@/pages/AITools";
import Notifications from "@/pages/Notifications";
import NotFound from "@/pages/not-found";

function App() {
  return (
    <Layout>
      <Switch>
        <Route path="/" component={Dashboard} />
        <Route path="/tasks/:id" component={TaskDetail} />
        <Route path="/tasks" component={Tasks} />
        <Route path="/content" component={Content} />
        <Route path="/documents" component={Documents} />
        <Route path="/ai" component={AITools} />
        <Route path="/notifications" component={Notifications} />
        <Route component={NotFound} />
      </Switch>
    </Layout>
  );
}

export default App;
