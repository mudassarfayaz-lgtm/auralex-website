import React from 'react';

const BaseSvg = ({ children, className = "h-6 w-6", fill = "none" }: { children?: React.ReactNode, className?: string, fill?: string }) => (
  <svg 
    xmlns="http://www.w3.org/2000/svg" 
    className={className} 
    fill={fill} 
    viewBox="0 0 24 24" 
    stroke="currentColor" 
    strokeWidth={1.5}
  >
    {children}
  </svg>
);

export const ImageIcon = (props: any) => <BaseSvg {...props}><path strokeLinecap="round" strokeLinejoin="round" d="M2.25 15.75l5.159-5.159a2.25 2.25 0 013.182 0l5.159 5.159m-1.5-1.5l1.409-1.409a2.25 2.25 0 013.182 0l2.909 2.909m-18 3.75h16.5a1.5 1.5 0 001.5-1.5V6.75a1.5 1.5 0 00-1.5-1.5H3.75a1.5 1.5 0 00-1.5 1.5v12.909a1.5 1.5 0 001.5 1.5zm4.708-2.812a.75.75 0 110-1.5.75.75 0 010 1.5z" /></BaseSvg>;
export const HistoryIcon = (props: any) => <BaseSvg {...props}><path strokeLinecap="round" strokeLinejoin="round" d="M12 6v6h4.5m4.5 0a9 9 0 11-18 0 9 9 0 0118 0z" /></BaseSvg>;
export const CloseIcon = (props: any) => <BaseSvg {...props}><path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" /></BaseSvg>;
export const VideoIcon = (props: any) => <BaseSvg {...props}><path strokeLinecap="round" strokeLinejoin="round" d="M6 20.25h12m-7.5-3v3m3-3v3m-10.125-3h17.25c.621 0 1.125-.504 1.125-1.125V4.875c0-.621-.504-1.125-1.125-1.125H3.375c-.621 0-1.125.504-1.125 1.125v11.25c0 .621.504 1.125 1.125 1.125z" /></BaseSvg>;
export const BoldIcon = (props: any) => <BaseSvg {...props}><path strokeLinecap="round" strokeLinejoin="round" d="M6.75 3.744h-.753v16.5h7.125a4.125 4.125 0 000-8.25 4.125 4.125 0 000-8.25H6.75zm0 0v8.25m0 0h5.25m-5.25 0v8.25" /></BaseSvg>;
export const ItalicIcon = (props: any) => <BaseSvg {...props}><path strokeLinecap="round" strokeLinejoin="round" d="M10.5 4.5L9 21m6.75-16.5L14.25 21M4.5 4.5h15M4.5 19.5h15" /></BaseSvg>;
export const UnderlineIcon = (props: any) => <BaseSvg {...props}><path strokeLinecap="round" strokeLinejoin="round" d="M17.25 3.75V11.25a5.25 5.25 0 01-10.5 0V3.75m14.25 16.5h-18" /></BaseSvg>;
export const SparklesIcon = (props: any) => <BaseSvg {...props}><path strokeLinecap="round" strokeLinejoin="round" d="M9.813 15.904L9 18.75l-.813-2.846a4.5 4.5 0 00-3.09-3.09L2.25 12l2.846-.813a4.5 4.5 0 003.09-3.09L9 5.25l.813 2.846a4.5 4.5 0 003.09 3.09L15.75 12l-2.846.813a4.5 4.5 0 00-3.09 3.09zM18.259 8.715L18 9.75l-.259-1.035a3.375 3.375 0 00-2.455-2.456L14.25 6l1.036-.259a3.375 3.375 0 002.455-2.456L18 2.25l.259 1.035a3.375 3.375 0 002.456 2.456L21.75 6l-1.035.259a3.375 3.375 0 00-2.456 2.456zM16.894 20.567L16.5 21.75l-.394-1.183a2.25 2.25 0 00-1.423-1.423L13.5 18.75l1.183-.394a2.25 2.25 0 001.423-1.423l.394-1.183.394 1.183a2.25 2.25 0 001.423 1.423l1.183.394-1.183.394a2.25 2.25 0 00-1.423 1.423z" /></BaseSvg>;
export const LoadingIcon = (props: any) => <BaseSvg {...props} className={`animate-spin ${props.className}`}><path strokeLinecap="round" strokeLinejoin="round" d="M16.023 9.348h4.992v-.001M2.985 19.644v-4.992m0 0h4.992m-4.993 0l3.181 3.183a8.25 8.25 0 0013.803-3.7M4.031 9.865a8.25 8.25 0 0113.803-3.7l3.181 3.182m0-4.991v4.99" /></BaseSvg>;
export const CogIcon = (props: any) => <BaseSvg {...props}><path strokeLinecap="round" strokeLinejoin="round" d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" /><path strokeLinecap="round" strokeLinejoin="round" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" /></BaseSvg>;
export const CheckIcon = (props: any) => <BaseSvg {...props}><path strokeLinecap="round" strokeLinejoin="round" d="M4.5 12.75l6 6 9-13.5" /></BaseSvg>;
export const PenNibIcon = (props: any) => <BaseSvg {...props}><path strokeLinecap="round" strokeLinejoin="round" d="M16.862 4.487l1.687-1.688a1.875 1.875 0 112.652 2.652L10.582 16.07a4.5 4.5 0 01-1.897 1.13L6 18l.8-2.685a4.5 4.5 0 011.13-1.897l8.932-8.931zm0 0L19.5 7.125M18 14v4.75A2.25 2.25 0 0115.75 21H5.25A2.25 2.25 0 013 18.75V8.25A2.25 2.25 0 015.25 6H10" /></BaseSvg>;
export const StudioLogoIcon = (props: any) => <BaseSvg {...props} fill="currentColor"><path d="M12 2L4.5 20.29l.71.71L12 18l6.79 3 .71-.71L12 2z" /></BaseSvg>;

export const SunIcon = (props: any) => (
  <BaseSvg {...props}>
    <circle cx="12" cy="12" r="3.5" stroke="currentColor" fill="none" />
    <path strokeLinecap="round" d="M12 2.5v2m0 15v2m6.717-14.217l-1.414 1.414m-10.606 10.606l-1.414 1.414M21.5 12h-2m-15 0h-2m14.217 6.717l-1.414-1.414M6.343 6.343L4.929 4.929" />
  </BaseSvg>
);

export const MoonIcon = (props: any) => (
  <BaseSvg {...props}>
    <path strokeLinecap="round" strokeLinejoin="round" d="M21 12.79A9 9 0 1111.21 3 7 7 0 0021 12.79z" />
  </BaseSvg>
);
