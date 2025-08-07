import React, { createContext, useContext, useReducer, useEffect } from 'react';
import { authAPI, setAuthToken, setCurrentUser, getCurrentUser, isAuthenticated } from '../services/api';

// Initial state
const initialState = {
  user: null,
  isAuthenticated: false,
  loading: true,
  error: null
};

// Auth action types
const AUTH_ACTIONS = {
  AUTH_START: 'AUTH_START',
  AUTH_SUCCESS: 'AUTH_SUCCESS',
  AUTH_FAILURE: 'AUTH_FAILURE',
  LOGOUT: 'LOGOUT',
  CLEAR_ERROR: 'CLEAR_ERROR',
  UPDATE_USER: 'UPDATE_USER'
};

// Auth reducer
const authReducer = (state, action) => {
  switch (action.type) {
    case AUTH_ACTIONS.AUTH_START:
      return {
        ...state,
        loading: true,
        error: null
      };
    case AUTH_ACTIONS.AUTH_SUCCESS:
      return {
        ...state,
        user: action.payload.user,
        isAuthenticated: true,
        loading: false,
        error: null
      };
    case AUTH_ACTIONS.AUTH_FAILURE:
      return {
        ...state,
        user: null,
        isAuthenticated: false,
        loading: false,
        error: action.payload.error
      };
    case AUTH_ACTIONS.LOGOUT:
      return {
        ...state,
        user: null,
        isAuthenticated: false,
        loading: false,
        error: null
      };
    case AUTH_ACTIONS.CLEAR_ERROR:
      return {
        ...state,
        error: null
      };
    case AUTH_ACTIONS.UPDATE_USER:
      return {
        ...state,
        user: action.payload.user
      };
    default:
      return state;
  }
};

// Create context
const AuthContext = createContext();

// Auth provider component
export const AuthProvider = ({ children }) => {
  const [state, dispatch] = useReducer(authReducer, initialState);

  // Check if user is already authenticated on app load
  useEffect(() => {
    const checkAuthStatus = () => {
      try {
        if (isAuthenticated()) {
          const user = getCurrentUser();
          if (user) {
            dispatch({
              type: AUTH_ACTIONS.AUTH_SUCCESS,
              payload: { user }
            });
          } else {
            dispatch({
              type: AUTH_ACTIONS.LOGOUT
            });
          }
        } else {
          dispatch({
            type: AUTH_ACTIONS.LOGOUT
          });
        }
      } catch (error) {
        dispatch({
          type: AUTH_ACTIONS.AUTH_FAILURE,
          payload: { error: 'Authentication check failed' }
        });
      }
    };

    checkAuthStatus();
  }, []);

  // Login function
  const login = async (credentials) => {
    try {
      dispatch({ type: AUTH_ACTIONS.AUTH_START });

      const response = await authAPI.login(credentials);
      const { token, user } = response.data;

      // Store token and user data
      setAuthToken(token);
      setCurrentUser(user);

      dispatch({
        type: AUTH_ACTIONS.AUTH_SUCCESS,
        payload: { user }
      });

      return { success: true, user };
    } catch (error) {
      const errorMessage = error.response?.data?.message || 'Login failed';
      dispatch({
        type: AUTH_ACTIONS.AUTH_FAILURE,
        payload: { error: errorMessage }
      });
      return { success: false, error: errorMessage };
    }
  };

  // Register function
  const register = async (userData) => {
    try {
      dispatch({ type: AUTH_ACTIONS.AUTH_START });

      const response = await authAPI.register(userData);
      const message = response.data.message;

      // Note: Registration doesn't automatically log in the user
      dispatch({
        type: AUTH_ACTIONS.AUTH_FAILURE,
        payload: { error: null }
      });

      return { success: true, message };
    } catch (error) {
      const errorMessage = error.response?.data?.message || 'Registration failed';
      dispatch({
        type: AUTH_ACTIONS.AUTH_FAILURE,
        payload: { error: errorMessage }
      });
      return { success: false, error: errorMessage };
    }
  };

  // Logout function
  const logout = async () => {
    try {
      await authAPI.logout();
      dispatch({ type: AUTH_ACTIONS.LOGOUT });
      return { success: true };
    } catch (error) {
      // Even if logout fails on server, clear local state
      dispatch({ type: AUTH_ACTIONS.LOGOUT });
      return { success: true };
    }
  };

  // Update user function
  const updateUser = (userData) => {
    const updatedUser = { ...state.user, ...userData };
    setCurrentUser(updatedUser);
    dispatch({
      type: AUTH_ACTIONS.UPDATE_USER,
      payload: { user: updatedUser }
    });
  };

  // Clear error function
  const clearError = () => {
    dispatch({ type: AUTH_ACTIONS.CLEAR_ERROR });
  };

  // Check if user has specific role
  const hasRole = (role) => {
    if (!state.user) return false;
    
    if (role === 'admin') {
      return state.user.role === 'admin';
    } else if (role === 'manager') {
      return state.user.role === 'admin' || state.user.role === 'manager';
    }
    return true; // employee level access
  };

  // Check if user can access resource
  const canAccess = (resource, targetUserId = null) => {
    if (!state.user) return false;

    // Admin can access everything
    if (state.user.role === 'admin') return true;

    // Manager can access most things
    if (state.user.role === 'manager') {
      if (resource === 'admin-only') return false;
      return true;
    }

    // Employee can only access their own data
    if (targetUserId) {
      return state.user.id === targetUserId;
    }

    return true;
  };

  const value = {
    user: state.user,
    isAuthenticated: state.isAuthenticated,
    loading: state.loading,
    error: state.error,
    login,
    register,
    logout,
    updateUser,
    clearError,
    hasRole,
    canAccess
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
};

// Custom hook to use auth context
export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};

export default AuthContext;