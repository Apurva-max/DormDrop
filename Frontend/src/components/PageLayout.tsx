import { useOutletContext } from 'react-router-dom'
import Header from './Header'

interface PageLayout_Props{
    title: string;
    children: React.ReactNode
}

interface UserContext {
    userName: string
}

export default function PageLayout({title, children}: PageLayout_Props) {

    const {userName} = useOutletContext<UserContext>();

  return (
    <>
        <Header title={title} userName={userName}/>
        {children}
    </>
  )
}

