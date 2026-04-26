// 培训管理系统核心逻辑
class TrainingManagementSystem {
    constructor() {
        this.courses = [];
        this.employees = [];
        this.enrollments = [];
        this.currentEmployee = null;
        this.currentCourseIdToDelete = null;
        this.init();
    }

    init() {
        this.generateDemoData();
        this.bindEvents();
        this.renderAll();
    }

    // 生成演示数据
    generateDemoData() {
        // 生成员工数据
        const employeeNames = [
            '张三', '李四', '王五', '赵六', '钱七',
            '孙八', '周九', '吴十', '郑一', '王二'
        ];
        
        this.employees = employeeNames.map((name, index) => ({
            id: index + 1,
            name: name,
            department: ['技术部', '市场部', '销售部', '人事部', '财务部'][index % 5]
        }));

        // 生成课程数据
        const courseData = [
            { name: '领导力培训', type: '管理', duration: 8, instructor: '张教授', status: '进行中', satisfaction: 4.5 },
            { name: 'Python编程基础', type: '技术', duration: 16, instructor: '李工程师', status: '进行中', satisfaction: 4.8 },
            { name: '销售技巧提升', type: '销售', duration: 6, instructor: '王经理', status: '已结束', satisfaction: 4.2 },
            { name: '公司规章制度解读', type: '制度', duration: 4, instructor: '赵主管', status: '进行中', satisfaction: 4.0 },
            { name: '团队协作与沟通', type: '管理', duration: 8, instructor: '刘顾问', status: '已结束', satisfaction: 4.7 },
            { name: '数据分析与应用', type: '技术', duration: 12, instructor: '陈博士', status: '进行中', satisfaction: 4.9 },
            { name: '客户关系管理', type: '销售', duration: 6, instructor: '杨总监', status: '已结束', satisfaction: 4.3 },
            { name: '安全生产规范', type: '制度', duration: 4, instructor: '安全员', status: '进行中', satisfaction: 3.8 }
        ];

        this.courses = courseData.map((course, index) => ({
            id: index + 1,
            ...course,
            enrolledCount: 0
        }));

        // 生成报名记录
        const enrollmentData = [];
        // 每个员工随机报名一些课程
        this.employees.forEach(employee => {
            const enrolledCourses = this.getRandomElements(this.courses, Math.floor(Math.random() * 4) + 2);
            enrolledCourses.forEach(course => {
                const score = Math.floor(Math.random() * 41) + 60; // 60-100分
                const satisfaction = Math.floor(Math.random() * 3) + 3; // 3-5分
                enrollmentData.push({
                    id: enrollmentData.length + 1,
                    employeeId: employee.id,
                    courseId: course.id,
                    score: score,
                    satisfaction: satisfaction,
                    enrolledAt: new Date().toISOString()
                });
                // 更新课程报名人数
                const courseToUpdate = this.courses.find(c => c.id === course.id);
                if (courseToUpdate) {
                    courseToUpdate.enrolledCount++;
                }
            });
        });

        this.enrollments = enrollmentData;
        this.currentEmployee = this.employees[0];
    }

    // 从数组中随机获取n个元素
    getRandomElements(arr, n) {
        const shuffled = [...arr].sort(() => 0.5 - Math.random());
        return shuffled.slice(0, n);
    }

    // 绑定事件
    bindEvents() {
        // 导航切换
        document.querySelectorAll('.nav-link').forEach(link => {
            link.addEventListener('click', (e) => {
                e.preventDefault();
                this.switchModule(link.dataset.module);
            });
        });

        // 新增课程按钮
        document.getElementById('add-course-btn').addEventListener('click', () => {
            this.openCourseModal();
        });

        // 模态框关闭按钮
        document.querySelectorAll('.close').forEach(closeBtn => {
            closeBtn.addEventListener('click', () => {
                this.closeAllModals();
            });
        });

        // 取消按钮
        document.getElementById('cancel-btn').addEventListener('click', () => {
            this.closeAllModals();
        });

        document.getElementById('cancel-delete-btn').addEventListener('click', () => {
            this.closeAllModals();
        });

        // 保存课程按钮
        document.getElementById('save-course-btn').addEventListener('click', () => {
            this.saveCourse();
        });

        // 确认删除按钮
        document.getElementById('confirm-delete-btn').addEventListener('click', () => {
            this.confirmDeleteCourse();
        });

        // 员工选择器变化
        document.getElementById('employee-select').addEventListener('change', (e) => {
            this.currentEmployee = this.employees.find(emp => emp.id === parseInt(e.target.value));
            this.renderEnrollmentTable();
        });

        document.getElementById('archive-employee-select').addEventListener('change', (e) => {
            const employee = this.employees.find(emp => emp.id === parseInt(e.target.value));
            this.renderArchives(employee);
        });

        // 搜索和过滤
        document.getElementById('course-search').addEventListener('input', () => {
            this.renderCoursesTable();
        });

        document.getElementById('course-type-filter').addEventListener('change', () => {
            this.renderCoursesTable();
        });

        document.getElementById('course-status-filter').addEventListener('change', () => {
            this.renderCoursesTable();
        });

        document.getElementById('enrollment-search').addEventListener('input', () => {
            this.renderEnrollmentTable();
        });

        document.getElementById('enrollment-status-filter').addEventListener('change', () => {
            this.renderEnrollmentTable();
        });

        // 重置筛选按钮
        document.getElementById('reset-course-filter').addEventListener('click', () => {
            this.resetCourseFilter();
        });

        document.getElementById('reset-enrollment-filter').addEventListener('click', () => {
            this.resetEnrollmentFilter();
        });

        // 点击模态框外部关闭
        window.addEventListener('click', (e) => {
            const modals = document.querySelectorAll('.modal');
            modals.forEach(modal => {
                if (e.target === modal) {
                    modal.classList.remove('active');
                }
            });
        });
    }

    // 切换模块
    switchModule(moduleName) {
        // 更新导航状态
        document.querySelectorAll('.nav-link').forEach(link => {
            link.classList.remove('active');
            if (link.dataset.module === moduleName) {
                link.classList.add('active');
            }
        });

        // 显示对应模块
        document.querySelectorAll('.module').forEach(module => {
            module.classList.remove('active');
        });
        document.getElementById(`${moduleName}-module`).classList.add('active');

        // 根据模块渲染对应数据
        if (moduleName === 'courses') {
            this.renderCoursesTable();
        } else if (moduleName === 'enrollment') {
            this.renderEnrollmentTable();
        } else if (moduleName === 'archives') {
            this.renderArchives(this.currentEmployee);
        } else if (moduleName === 'reports') {
            this.renderReports();
        }
    }

    // 渲染所有员工选择器
    renderEmployeeSelectors() {
        const employeeSelect = document.getElementById('employee-select');
        const archiveEmployeeSelect = document.getElementById('archive-employee-select');
        
        employeeSelect.innerHTML = '';
        archiveEmployeeSelect.innerHTML = '';
        
        this.employees.forEach(employee => {
            const option1 = document.createElement('option');
            option1.value = employee.id;
            option1.textContent = `${employee.name} (${employee.department})`;
            if (this.currentEmployee && this.currentEmployee.id === employee.id) {
                option1.selected = true;
            }
            employeeSelect.appendChild(option1);

            const option2 = document.createElement('option');
            option2.value = employee.id;
            option2.textContent = `${employee.name} (${employee.department})`;
            if (this.currentEmployee && this.currentEmployee.id === employee.id) {
                option2.selected = true;
            }
            archiveEmployeeSelect.appendChild(option2);
        });
    }

    // 渲染课程表格
    renderCoursesTable() {
        const tableBody = document.querySelector('#courses-table tbody');
        tableBody.innerHTML = '';

        // 获取搜索和过滤条件
        const searchTerm = document.getElementById('course-search').value.toLowerCase();
        const typeFilter = document.getElementById('course-type-filter').value;
        const statusFilter = document.getElementById('course-status-filter').value;

        // 过滤课程
        const filteredCourses = this.courses.filter(course => {
            const matchesSearch = course.name.toLowerCase().includes(searchTerm) || 
                                 course.instructor.toLowerCase().includes(searchTerm);
            const matchesType = !typeFilter || course.type === typeFilter;
            const matchesStatus = !statusFilter || course.status === statusFilter;
            return matchesSearch && matchesType && matchesStatus;
        });

        // 渲染表格行
        filteredCourses.forEach(course => {
            const row = document.createElement('tr');
            row.innerHTML = `
                <td>${course.name}</td>
                <td><span class="type-${course.type}">${course.type}</span></td>
                <td>${course.duration}</td>
                <td>${course.instructor}</td>
                <td><span class="status-tag ${course.status === '进行中' ? 'status-ongoing' : 'status-finished'}">${course.status}</span></td>
                <td class="action-buttons">
                    <button class="btn btn-primary btn-sm" onclick="tms.editCourse(${course.id})">编辑</button>
                    <button class="btn btn-danger btn-sm" onclick="tms.deleteCourse(${course.id})">删除</button>
                </td>
            `;
            tableBody.appendChild(row);
        });

        // 如果没有数据，显示提示
        if (filteredCourses.length === 0) {
            const row = document.createElement('tr');
            row.innerHTML = '<td colspan="6" style="text-align: center; color: #666;">暂无课程数据</td>';
            tableBody.appendChild(row);
        }
    }

    // 渲染报名表格
    renderEnrollmentTable() {
        const tableBody = document.querySelector('#enrollment-table tbody');
        tableBody.innerHTML = '';

        if (!this.currentEmployee) return;

        // 获取搜索和过滤条件
        const searchTerm = document.getElementById('enrollment-search').value.toLowerCase();
        const statusFilter = document.getElementById('enrollment-status-filter').value;

        // 过滤课程
        const filteredCourses = this.courses.filter(course => {
            const matchesSearch = course.name.toLowerCase().includes(searchTerm) || 
                                 course.instructor.toLowerCase().includes(searchTerm);
            const matchesStatus = !statusFilter || course.status === statusFilter;
            return matchesSearch && matchesStatus;
        });

        // 检查当前员工的报名情况
        const employeeEnrollments = this.enrollments.filter(
            e => e.employeeId === this.currentEmployee.id
        );

        // 渲染表格行
        filteredCourses.forEach(course => {
            const enrollment = employeeEnrollments.find(e => e.courseId === course.id);
            const isEnrolled = !!enrollment;
            const isCourseFinished = course.status === '已结束';

            const row = document.createElement('tr');
            row.innerHTML = `
                <td>${course.name}</td>
                <td><span class="type-${course.type}">${course.type}</span></td>
                <td>${course.duration}</td>
                <td>${course.instructor}</td>
                <td><span class="status-tag ${isCourseFinished ? 'status-finished' : 'status-ongoing'}">${course.status}</span></td>
                <td><span class="status-tag ${isEnrolled ? 'status-enrolled' : 'status-not-enrolled'}">${isEnrolled ? '已报名' : '未报名'}</span></td>
                <td class="action-buttons">
                    ${isEnrolled ? 
                        `<button class="btn btn-secondary btn-sm ${isCourseFinished ? 'disabled' : ''}" ${isCourseFinished ? 'disabled' : ''} onclick="tms.cancelEnrollment(${course.id})">取消报名</button>` : 
                        `<button class="btn btn-success btn-sm ${isCourseFinished ? 'disabled' : ''}" ${isCourseFinished ? 'disabled' : ''} onclick="tms.enrollCourse(${course.id})">报名</button>`
                    }
                </td>
            `;
            tableBody.appendChild(row);
        });

        // 如果没有数据，显示提示
        if (filteredCourses.length === 0) {
            const row = document.createElement('tr');
            row.innerHTML = '<td colspan="7" style="text-align: center; color: #666;">暂无课程数据</td>';
            tableBody.appendChild(row);
        }
    }

    // 渲染培训档案
    renderArchives(employee) {
        if (!employee) return;

        const tableBody = document.querySelector('#archives-table tbody');
        tableBody.innerHTML = '';

        // 获取员工的所有报名记录
        const employeeEnrollments = this.enrollments.filter(
            e => e.employeeId === employee.id
        );

        // 统计数据
        let totalHours = 0;
        let totalScore = 0;
        let scoreCount = 0;

        // 渲染表格行
        employeeEnrollments.forEach(enrollment => {
            const course = this.courses.find(c => c.id === enrollment.courseId);
            if (!course) return;

            totalHours += course.duration;
            
            const isCourseFinished = course.status === '已结束';
            let scoreDisplay = '';
            let satisfactionDisplay = '';
            
            if (isCourseFinished) {
                totalScore += enrollment.score;
                scoreCount++;
                scoreDisplay = `${enrollment.score}分`;
                satisfactionDisplay = `
                    <div class="stars">
                        ${this.renderStars(enrollment.satisfaction)}
                    </div>
                `;
            } else {
                scoreDisplay = '<span style="color: #999;">暂无成绩</span>';
                satisfactionDisplay = '<span style="color: #999;">等待培训结束</span>';
            }

            const row = document.createElement('tr');
            row.innerHTML = `
                <td>${course.name}</td>
                <td><span class="type-${course.type}">${course.type}</span></td>
                <td>${course.duration}</td>
                <td>${course.instructor}</td>
                <td><span class="status-tag ${isCourseFinished ? 'status-finished' : 'status-ongoing'}">${course.status}</span></td>
                <td>${scoreDisplay}</td>
                <td>${satisfactionDisplay}</td>
            `;
            tableBody.appendChild(row);
        });

        // 更新统计卡片
        document.getElementById('total-enrolled').textContent = employeeEnrollments.length;
        document.getElementById('total-hours').textContent = totalHours;
        document.getElementById('avg-score').textContent = scoreCount > 0 ? Math.round(totalScore / scoreCount) : 0;

        // 如果没有数据，显示提示
        if (employeeEnrollments.length === 0) {
            const row = document.createElement('tr');
            row.innerHTML = '<td colspan="7" style="text-align: center; color: #666;">暂无培训记录</td>';
            tableBody.appendChild(row);
        }
    }

    // 渲染星星评分
    renderStars(score) {
        let stars = '';
        for (let i = 1; i <= 5; i++) {
            if (i <= score) {
                stars += '<span class="filled">★</span>';
            } else {
                stars += '<span>☆</span>';
            }
        }
        return stars;
    }

    // 渲染统计报表
    renderReports() {
        // 培训覆盖率
        const totalEmployees = this.employees.length;
        const trainedEmployees = [...new Set(this.enrollments.map(e => e.employeeId))].length;
        const coverageRate = totalEmployees > 0 ? Math.round((trainedEmployees / totalEmployees) * 100) : 0;

        document.getElementById('total-employees').textContent = totalEmployees;
        document.getElementById('trained-employees').textContent = trainedEmployees;
        document.getElementById('coverage-rate').textContent = `${coverageRate}%`;
        document.getElementById('coverage-progress').style.width = `${coverageRate}%`;

        // 课程满意度
        const totalCourses = this.courses.length;
        let totalSatisfaction = 0;
        let satisfactionCount = 0;

        this.enrollments.forEach(enrollment => {
            if (enrollment.satisfaction) {
                totalSatisfaction += enrollment.satisfaction;
                satisfactionCount++;
            }
        });

        const avgSatisfaction = satisfactionCount > 0 ? (totalSatisfaction / satisfactionCount).toFixed(1) : 0;

        document.getElementById('total-courses').textContent = totalCourses;
        document.getElementById('avg-satisfaction').textContent = avgSatisfaction;

        // 课程满意度表格
        const satisfactionTableBody = document.querySelector('#satisfaction-table tbody');
        satisfactionTableBody.innerHTML = '';

        this.courses.forEach(course => {
            const courseEnrollments = this.enrollments.filter(e => e.courseId === course.id);
            let courseTotalSatisfaction = 0;
            let courseSatisfactionCount = 0;

            courseEnrollments.forEach(enrollment => {
                if (enrollment.satisfaction) {
                    courseTotalSatisfaction += enrollment.satisfaction;
                    courseSatisfactionCount++;
                }
            });

            const courseAvgSatisfaction = courseSatisfactionCount > 0 ? 
                (courseTotalSatisfaction / courseSatisfactionCount).toFixed(1) : '-';

            const row = document.createElement('tr');
            row.innerHTML = `
                <td>${course.name}</td>
                <td><span class="type-${course.type}">${course.type}</span></td>
                <td>${course.instructor}</td>
                <td>
                    <div class="stars">
                        ${courseAvgSatisfaction !== '-' ? this.renderStars(Math.round(parseFloat(courseAvgSatisfaction))) : '-'}
                    </div>
                    (${courseAvgSatisfaction})
                </td>
                <td>${course.enrolledCount}</td>
            `;
            satisfactionTableBody.appendChild(row);
        });

        // 课程类型分布
        const typeDistribution = {};
        this.courses.forEach(course => {
            typeDistribution[course.type] = (typeDistribution[course.type] || 0) + 1;
        });

        const typeDistributionContainer = document.getElementById('type-distribution');
        typeDistributionContainer.innerHTML = '';

        Object.entries(typeDistribution).forEach(([type, count]) => {
            const typeItem = document.createElement('div');
            typeItem.className = 'type-item';
            typeItem.innerHTML = `
                <div class="type-name"><span class="type-${type}">${type}</span></div>
                <div class="type-count">${count} 门课程</div>
            `;
            typeDistributionContainer.appendChild(typeItem);
        });
    }

    // 打开课程模态框（新增或编辑）
    openCourseModal(courseId = null) {
        const modal = document.getElementById('course-modal');
        const modalTitle = document.getElementById('modal-title');
        const courseForm = document.getElementById('course-form');

        if (courseId) {
            // 编辑模式
            const course = this.courses.find(c => c.id === courseId);
            if (course) {
                modalTitle.textContent = '编辑课程';
                document.getElementById('course-id').value = course.id;
                document.getElementById('course-name').value = course.name;
                document.getElementById('course-type').value = course.type;
                document.getElementById('course-duration').value = course.duration;
                document.getElementById('course-instructor').value = course.instructor;
                document.getElementById('course-status').value = course.status;
            }
        } else {
            // 新增模式
            modalTitle.textContent = '新增课程';
            courseForm.reset();
            document.getElementById('course-id').value = '';
        }

        modal.classList.add('active');
    }

    // 保存课程
    saveCourse() {
        const courseId = document.getElementById('course-id').value;
        const courseData = {
            name: document.getElementById('course-name').value.trim(),
            type: document.getElementById('course-type').value,
            duration: parseInt(document.getElementById('course-duration').value),
            instructor: document.getElementById('course-instructor').value.trim(),
            status: document.getElementById('course-status').value
        };

        // 验证表单
        if (!courseData.name) {
            alert('请输入课程名称');
            return;
        }
        if (!courseData.instructor) {
            alert('请输入讲师姓名');
            return;
        }
        if (isNaN(courseData.duration) || courseData.duration <= 0) {
            alert('请输入有效的课程时长');
            return;
        }

        if (courseId) {
            // 更新现有课程
            const index = this.courses.findIndex(c => c.id === parseInt(courseId));
            if (index !== -1) {
                this.courses[index] = { ...this.courses[index], ...courseData };
            }
        } else {
            // 新增课程
            const newId = this.courses.length > 0 ? 
                Math.max(...this.courses.map(c => c.id)) + 1 : 1;
            this.courses.push({
                id: newId,
                ...courseData,
                enrolledCount: 0
            });
        }

        this.closeAllModals();
        this.renderCoursesTable();
    }

    // 编辑课程
    editCourse(courseId) {
        this.openCourseModal(courseId);
    }

    // 删除课程
    deleteCourse(courseId) {
        this.currentCourseIdToDelete = courseId;
        const modal = document.getElementById('confirm-modal');
        modal.classList.add('active');
    }

    // 确认删除课程
    confirmDeleteCourse() {
        if (this.currentCourseIdToDelete) {
            // 删除课程
            this.courses = this.courses.filter(c => c.id !== this.currentCourseIdToDelete);
            // 删除相关报名记录
            this.enrollments = this.enrollments.filter(e => e.courseId !== this.currentCourseIdToDelete);
            
            this.currentCourseIdToDelete = null;
            this.closeAllModals();
            this.renderCoursesTable();
        }
    }

    // 报名课程
    enrollCourse(courseId) {
        if (!this.currentEmployee) {
            alert('请先选择员工');
            return;
        }

        // 检查是否已经报名
        const existingEnrollment = this.enrollments.find(
            e => e.employeeId === this.currentEmployee.id && e.courseId === courseId
        );

        if (existingEnrollment) {
            alert('您已经报名了这门课程');
            return;
        }

        // 创建新的报名记录
        const newEnrollment = {
            id: this.enrollments.length > 0 ? 
                Math.max(...this.enrollments.map(e => e.id)) + 1 : 1,
            employeeId: this.currentEmployee.id,
            courseId: courseId,
            score: Math.floor(Math.random() * 41) + 60, // 随机生成60-100分
            satisfaction: Math.floor(Math.random() * 3) + 3, // 随机生成3-5分
            enrolledAt: new Date().toISOString()
        };

        this.enrollments.push(newEnrollment);

        // 更新课程报名人数
        const course = this.courses.find(c => c.id === courseId);
        if (course) {
            course.enrolledCount++;
        }

        this.renderEnrollmentTable();
        alert('报名成功！');
    }

    // 取消报名
    cancelEnrollment(courseId) {
        if (!this.currentEmployee) {
            alert('请先选择员工');
            return;
        }

        // 找到并删除报名记录
        const enrollmentIndex = this.enrollments.findIndex(
            e => e.employeeId === this.currentEmployee.id && e.courseId === courseId
        );

        if (enrollmentIndex !== -1) {
            this.enrollments.splice(enrollmentIndex, 1);
            
            // 更新课程报名人数
            const course = this.courses.find(c => c.id === courseId);
            if (course && course.enrolledCount > 0) {
                course.enrolledCount--;
            }

            this.renderEnrollmentTable();
            alert('已取消报名');
        }
    }

    // 重置课程管理筛选
    resetCourseFilter() {
        document.getElementById('course-search').value = '';
        document.getElementById('course-type-filter').value = '';
        document.getElementById('course-status-filter').value = '';
        this.renderCoursesTable();
    }

    // 重置培训报名筛选
    resetEnrollmentFilter() {
        document.getElementById('enrollment-search').value = '';
        document.getElementById('enrollment-status-filter').value = '';
        this.renderEnrollmentTable();
    }

    // 关闭所有模态框
    closeAllModals() {
        document.querySelectorAll('.modal').forEach(modal => {
            modal.classList.remove('active');
        });
    }

    // 渲染所有
    renderAll() {
        this.renderEmployeeSelectors();
        this.renderCoursesTable();
        this.renderEnrollmentTable();
        this.renderArchives(this.currentEmployee);
        this.renderReports();
    }
}

// 初始化系统
const tms = new TrainingManagementSystem();
