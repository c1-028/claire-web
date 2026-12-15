const oldRoute=location.hash.slice(1);
if(oldRoute.startsWith('lab/')){
 location.replace('lab.html?'+new URLSearchParams({lab:oldRoute.slice(4)}));
}else if(['courses','experiments','practical'].includes(oldRoute)){
 location.replace(oldRoute+'.html');
}
