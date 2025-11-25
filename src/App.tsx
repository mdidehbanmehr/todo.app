import { Box, Center, Loader } from '@mantine/core';
import { useAuth } from './auth/AuthProvider';
import { AuthForm } from './components/AuthForm';
import { HeaderBar } from './components/HeaderBar';
import { TodoBoard } from './components/TodoBoard';
import './App.css';

function App() {
  const { isAuthenticated, isAuthReady } = useAuth();

  if (!isAuthReady) {
    return (
      <Center h="100vh">
        <Loader />
      </Center>
    );
  }

  if (!isAuthenticated) {
    return (
      <Box className="app-shell">
        <Center h="100vh">
          <AuthForm />
        </Center>
      </Box>
    );
  }

  return (
    <Box className="app-shell">
      <HeaderBar />
      <TodoBoard />
    </Box>
  );
}

export default App;
