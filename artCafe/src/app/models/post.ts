
  export interface Post {
    success: any;

    isDescriptionVisible: boolean;
    isFormVisible: boolean; // ADĂUGA
    id: string;          // ID-ul postării
    name: string;         // Numele postării
    description: string;  // Descrierea postării
    photo: string;        // URL-ul pozei
    video: string;        // URL-ul video-ului
    likes: any[];         // Array cu utilizatori care au dat like
    comments: any[];      // Array cu comentarii
    categoryId: string;   // ID-ul categoriei postării
    category: any;    
    postedBy: any
    commentsCount: number
    likesCount: number
  }