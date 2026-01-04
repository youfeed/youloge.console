/**
 * 读写临时配置文件
 * 
 */

export default (key,val=false)=>{
    let Storage = JSON.parse(sessionStorage.getItem(key) || '{}')
    return val ? sessionStorage.setItem(key,JSON.stringify({...Storage,...val}))  : Storage; 
}