/**
 * 用户登录权限是否有效
 * 
 */
export default () => {
    const now = Date.now() / 1000 >> 0;
    const { access_token, expire } = useStorage('youloge');
    return (access_token && expire > now) ? {access_token,expire} : false;
}