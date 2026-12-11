/**
 * 增加超时
 * 批量请求：不做权限判断 返回resolve
 * 请求地址、APIKEY、超时与自定义请求头统一由 storeDeploy 提供
 **/
export default (pathname, params = {}, timeout) => {
    const stateDeploy = storeDeploy();
    const { APIURL, APIKEY } = stateDeploy;
    const access_token = useAuth()?.access_token;
    const requestTimeout = Number(timeout || stateDeploy.timeout) || 5000;

    const url = new URL(APIURL || '/');
    url.pathname = pathname;
    const headers = new Headers();
    headers.append('Organization', APIKEY);
    headers.append('Authorization', access_token);
    headers.append('Content-Type', 'application/json');
    // 合并部署配置中的自定义请求头
    Object.entries(stateDeploy.customHeaders()).forEach(([key, value]) => {
        headers.set(key, value);
    });

    return new Promise((resolve, reject) => {
        const controller = new AbortController();
        const signal = controller.signal;
        params.id = crypto.randomUUID();
        const timer = setTimeout(() => {
            controller.abort();
            reject({ code: 408, message: '请求超时' });
        }, requestTimeout);
        fetch(url.href, {
            method: 'POST',
            headers: headers,
            signal: signal,
            body: JSON.stringify(params),
        }).then(res => res.json()).then(({ error, result }) => {
            clearTimeout(timer);
            // 务必清除本地Token 否则陷入无限循环
            if (error && error.code === 401) {
                useStorage('youloge', { expire: 0 });
                location.reload();
            }
            if (error) {
                reject(error);
                return;
            }
            // 兼容直接返回业务对象的接口（如 login/authorize 返回裸 profile）
            resolve(result);
        }).catch(err => {
            clearTimeout(timer);
            reject(err);
        });
    });
};
