import React, { useEffect, useRef, useState } from 'react';
import { useLocation, useNavigate } from 'react-router';
import { loadRemote } from '@module-federation/runtime';

const AuthRemoteWrapper = () => {
  const wrapperRef = useRef<HTMLDivElement>(null);
  const location = useLocation();
  const navigate = useNavigate();
  const remoteRef = useRef<any>(null);
  
  // Estado para garantir que o mount só ocorra após o download do remote
  const [isLoaded, setIsLoaded] = useState(false);
  const mountFnRef = useRef<any>(null);

  // 1. Carregamento Dinâmico via SDK
  useEffect(() => {
    const fetchRemote = async () => {
      try {
        // 'auth' é o nome do remote definido no init()
        // 'AuthApp' é o que foi exposto no 'exposes' do Remote
        const mfe = await loadRemote<{ mount: Function }>('auth/AuthApp');
        
        if (mfe) {
          mountFnRef.current = mfe.mount;
          setIsLoaded(true);
        }
      } catch (error) {
        console.error("Erro ao carregar o micro frontend de Auth:", error);
      }
    };

    fetchRemote();
  }, []);

  // 2. Efeito de Montagem (Executa quando o SDK termina o download)
  useEffect(() => {
    if (!isLoaded || !mountFnRef.current) return;

    const initialPath = location.pathname.replace('/auth', '') || '/';

    const result = mountFnRef.current({
      appRootEl: "#auth-mfe-container",
      initialPath,
      onNavigate: (nextInternalPath: string) => {
        const newPath = `/auth${nextInternalPath}`;
        if (location.pathname !== newPath) {
          navigate(newPath);
        }
      },
    });

    remoteRef.current = result;
    
    return () => {
      if (remoteRef.current?.unmount) {
        remoteRef.current.unmount();
      }
    };
  }, [isLoaded]); // Depende do estado de carregamento

  // 3. Sincronização: Host -> Remote
  useEffect(() => {
    if (remoteRef.current?.onHostNavigate) {
      const internalPath = location.pathname.replace('/auth', '') || '/';
      remoteRef.current.onHostNavigate(internalPath);
    }
  }, [location.pathname]);

  return <div id="auth-mfe-container" ref={wrapperRef}>
    {!isLoaded && <p>Carregando MFE...</p>}
  </div>;
};

export default AuthRemoteWrapper;