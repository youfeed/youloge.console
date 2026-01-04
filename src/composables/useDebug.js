
/**
 * 调试工具 composables
 * 
 */
export function useDebug() {
    const {promise,resolve,reject} = Promise.withResolvers()
    const {expire} = useConfig('debug');
    const now = new Date().getTime() / 1000 >> 0;
    if(expire && expire > now) return resolve(true);
    fetch('https://api.youloge.com/apikey/debug',{method:'POST'}).then(res=>res.json()).then(({result})=>{
        useStorage('debug',result);
        useConfig('youloge',{APIKEY:result.apikey})
        resolve(true)
    }).catch(err=>reject(false))


    return promise;
}
