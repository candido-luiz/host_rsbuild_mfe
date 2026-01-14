// host/src/components/AuthRemoteWrapper.tsx
import React, { useEffect, useRef } from 'react';
import { useLocation, useNavigate } from 'react-router';
import { mount } from 'auth/AuthApp';

const AuthRemoteWrapper = () => {
  const wrapperRef = useRef<HTMLDivElement>(null);
  const location = useLocation(); // Hook do Host (Browser History)
  const navigate = useNavigate(); // Hook do Host
  const remoteRef = useRef<any>(null);

  // 1. Efeito de Montagem Inicial
  useEffect(() => {
    const containerSelector = "#auth-mfe-container";
    
    // Removemos o prefixo "/auth" para o Remote trabalhar com caminhos relativos internos
    const initialPath = location.pathname.replace('/auth', '') || '/';

    const result = mount({
      appRootEl: containerSelector,
      initialPath,
      onNavigate: (nextInternalPath) => {
        // Quando o Remote navegar internamente, atualizamos a URL do Host
        const newPath = `/auth${nextInternalPath}`;
        if (location.pathname !== newPath) {
          navigate(newPath);
        }
      },
    });

    remoteRef.current = result;
    return () => result?.unmount();
  }, []); // Só roda no mount

  // 2. Sincronização: Host -> Remote
  // Se a URL do navegador mudar (ex: botão voltar), avisamos o MemoryRouter do Remote
  useEffect(() => {
    if (remoteRef.current) {
      const internalPath = location.pathname.replace('/auth', '') || '/';
      remoteRef.current.onHostNavigate(internalPath);
    }
  }, [location.pathname]);

  return <div id="auth-mfe-container" ref={wrapperRef} />;
};

export default AuthRemoteWrapper;