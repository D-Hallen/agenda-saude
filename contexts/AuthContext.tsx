'use client'

import {useState, useEffect, ReactNode, createContext, useContext} from 'react'

interface User {
    id_usuario: string;
    nome: string;
    cpf: string;
    sexo: 'MASCULINO' | 'FEMININO' | 'OUTRO';
    tipo_usuario: 'PACIENTE' | 'ESPECIALISTA' | 'ADMINISTRADOR';
    roleId : string;
}

interface AuthContextData{
    user: User | null;
    isLoading: boolean;
    logout: () => void;
    login: (userData: User)=> void;
}

const AuthContext = createContext<AuthContextData>({} as AuthContextData)

export function AuthProvider ({children}: {children: ReactNode}){
    const [user, setUser] = useState<User | null>(null)
    const [isLoading, setIsLoading] = useState(true)

    useEffect(() => {
        async function loadUser(){
            try{
                const response = await fetch ('/api/auth/me')

                if (response.ok){
                    const data = await response.json()
                    setUser(data.user)
                }
            } catch (error){
                console.log("Erro ao carregar usuário: ", error)
            } finally{
                setIsLoading(false)
            }
        }   

        loadUser()
    }, [])

    async function logout(){
        setUser(null)
        try {
            const response = await fetch ('/api/auth/logout', {
                method: 'POST',
            })
            // if (response.ok){
            //     window.location.href = '/login'
            // }
        } catch (error){
            console.log ("Erro ao fazer logout: ", error)
        }
    }

    function login(userData: User) {
        setUser(userData)
    }

    return (
        <AuthContext.Provider value={{user, isLoading, logout, login}}>
            {children}
        </AuthContext.Provider>
    )
}

export function useAuth(){
    return useContext(AuthContext)
}