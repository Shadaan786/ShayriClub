import { Children, createContext, useState } from "react";

export const ModalContext = createContext()
export const ModalContextprovider = ({children})=>{

    const [isKalamMenuOpen, setIsKalamMenuOpen] = useState(false);
    const [kalamId, setKalamId] = useState("");
    const [isCommentModalOpen, setIsCommentModalOpen] = useState(false);
    const [isKalamCommentModalOpen, setIsKalamCommentModalOpen] = useState(false);
    const [menuPosition, setMenuPosition] = useState({ top: 0, right: 0 });
    const [postOpen, setPostOpen] = useState(null);
    const [kalamComment, setKalamComment] = useState("");
    const[isPlayerModalOpen, setIsPlayerModalOpen] = useState(false);
    const [kalamTrack, setKalamTrack] = useState([]);
    const [isPostMenuOpen, setIsPostMenuOpen] = useState(false);
    const [postMenuPosition, setPostMenuPosition] = useState({ top: 0, right: 0 });
    const [menuPostId, setMenuPostId] = useState("");
    const [postCommentMenuPosition, setPostCommentMenuPosition] = useState({ top: 0, right: 0});
    const [isSelfPostCommentMenuOpen, setIsSelfPostCommentMenuOpen] = useState(false);
    const [isPostCommentMenuOpen, setIsPostCommentMenuOpen] = useState(false);
    const [commentUserId, setCommentUserId] = useState("");
    const [postCommentId, setPostCommentId] = useState("");
    const [commentText, setCommentText] = useState("");
    const [notificationMenuPosition, setNotificationMenuPosition] = useState({ top: 0, right: 0});

    return(
    <ModalContext.Provider value = {{
        isKalamMenuOpen, 
        setIsKalamMenuOpen, 
        kalamId, setKalamId, 
        menuPosition, 
        setMenuPosition, 
        isCommentModalOpen, 
        setIsCommentModalOpen, 
        postOpen, 
        setPostOpen, 
        isKalamCommentModalOpen, 
        setIsKalamCommentModalOpen, 
        kalamComment, 
        setKalamComment, 
        isPlayerModalOpen, 
        setIsPlayerModalOpen, 
        kalamTrack, 
        setKalamTrack, 
        menuPostId,
        setMenuPostId, 
        postMenuPosition, 
        setPostMenuPosition, 
        isPostMenuOpen, 
        setIsPostMenuOpen,
        postCommentMenuPosition,
        setPostCommentMenuPosition,
        isSelfPostCommentMenuOpen,
        setIsSelfPostCommentMenuOpen,
        commentUserId,
        setCommentUserId,
        isPostCommentMenuOpen,
        setIsPostCommentMenuOpen,
        postCommentId,
        setPostCommentId,
        commentText,
        setCommentText,
        notificationMenuPosition,
        setNotificationMenuPosition
        }}>
        {children}
    </ModalContext.Provider>
)
}

// const ModalContext =()=>{
//     const [isOpened, setIsOpened] = useState(false);

// }

